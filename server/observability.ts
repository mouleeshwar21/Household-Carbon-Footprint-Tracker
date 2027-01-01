import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';

export type LogLevel = 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  method?: string;
  path?: string;
  status?: number;
  durationMs?: number;
  ip?: string;
  source?: string;
  error?: string;
  stack?: string;
  meta?: Record<string, unknown>;
}

/**
 * Extracts the first application frame (e.g. "server.ts:463:13") from an Error stack trace
 * so logs pinpoint the exact file and line where an error occurred.
 */
export function extractErrorSource(err: unknown): string | undefined {
  if (!(err instanceof Error) || !err.stack) return undefined;
  const lines = err.stack.split('\n').slice(1);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.includes('node_modules') || line.includes('node:internal')) {
      continue;
    }
    const match = line.match(/(?:at\s+.*?\()?(?:file:\/\/\/)?(.+?):(\d+):(\d+)\)?$/);
    if (match) {
      const fullPath = match[1].replace(/\\/g, '/');
      const shortFile = fullPath.split('/').slice(-2).join('/');
      return `${shortFile}:${match[2]}:${match[3]}`;
    }
  }
  return undefined;
}

export function logEvent(
  level: LogLevel,
  message: string,
  extra: Omit<LogEntry, 'timestamp' | 'level' | 'message'> = {}
): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...extra,
  };
  const serialized = JSON.stringify(entry);
  if (level === 'error') {
    console.error(serialized);
  } else if (level === 'warn') {
    console.warn(serialized);
  } else {
    console.log(serialized);
  }
}

export function logError(
  message: string,
  err: unknown,
  extra: Omit<LogEntry, 'timestamp' | 'level' | 'message' | 'source' | 'error' | 'stack'> = {}
): void {
  const isErr = err instanceof Error;
  logEvent('error', message, {
    ...extra,
    source: extractErrorSource(err),
    error: isErr ? err.message : String(err),
    stack: isErr && process.env.NODE_ENV !== 'production' ? err.stack : undefined,
  });
}

// --- Monitoring & Alerts ---
const MAX_LATENCY_SAMPLES = 500;
const ALERT_COOLDOWN_MS = 5 * 60 * 1000;

export interface MetricsState {
  startedAt: number;
  totalRequests: number;
  clientErrors: number;
  serverErrors: number;
  rateLimited: number;
  slowRequests: number;
  latenciesMs: number[];
  lastAlerts: Map<string, number>;
}

export function createMetricsTracker() {
  const state: MetricsState = {
    startedAt: Date.now(),
    totalRequests: 0,
    clientErrors: 0,
    serverErrors: 0,
    rateLimited: 0,
    slowRequests: 0,
    latenciesMs: [],
    lastAlerts: new Map(),
  };

  const slowThresholdMs = Number(process.env.SLOW_REQUEST_MS) || 1000;
  const errorRateThresholdPct = Number(process.env.ALERT_ERROR_RATE_PCT) || 5;
  const minSamplesForErrorAlert = 20;

  async function emitAlert(type: string, summary: string, details: Record<string, unknown>) {
    const now = Date.now();
    const lastSent = state.lastAlerts.get(type) ?? 0;
    if (now - lastSent < ALERT_COOLDOWN_MS) return;
    state.lastAlerts.set(type, now);

    logEvent('warn', `ALERT:${type}: ${summary}`, { meta: details });

    const webhookUrl = process.env.ALERT_WEBHOOK_URL?.trim();
    if (!webhookUrl) return;
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'ecotrack',
          type,
          summary,
          details,
          timestamp: new Date(now).toISOString(),
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (webhookErr) {
      logError('Failed to deliver alert webhook', webhookErr, { meta: { type } });
    }
  }

  function recordRequest(status: number, durationMs: number, method: string, routePath: string) {
    state.totalRequests += 1;
    state.latenciesMs.push(durationMs);
    if (state.latenciesMs.length > MAX_LATENCY_SAMPLES) {
      state.latenciesMs.shift();
    }

    if (status === 429) state.rateLimited += 1;
    if (status >= 400 && status < 500) state.clientErrors += 1;
    if (status >= 500) {
      state.serverErrors += 1;
      void emitAlert('server_error', `HTTP ${status} on ${method} ${routePath}`, {
        status,
        durationMs,
        method,
        path: routePath,
      });
    }

    if (durationMs > slowThresholdMs) {
      state.slowRequests += 1;
      void emitAlert('slow_response', `Slow response (${durationMs}ms) on ${method} ${routePath}`, {
        durationMs,
        thresholdMs: slowThresholdMs,
        method,
        path: routePath,
      });
    }

    if (state.totalRequests >= minSamplesForErrorAlert) {
      const errorRatePct = (state.serverErrors / state.totalRequests) * 100;
      if (errorRatePct >= errorRateThresholdPct) {
        void emitAlert(
          'high_error_rate',
          `5xx error rate at ${errorRatePct.toFixed(1)}% (threshold ${errorRateThresholdPct}%)`,
          { errorRatePct: Number(errorRatePct.toFixed(2)), serverErrors: state.serverErrors, totalRequests: state.totalRequests }
        );
      }
    }
  }

  function snapshot() {
    const sorted = [...state.latenciesMs].sort((a, b) => a - b);
    const count = sorted.length;
    const avg = count ? sorted.reduce((s, n) => s + n, 0) / count : 0;
    const p95 = count ? sorted[Math.min(count - 1, Math.floor(count * 0.95))] : 0;
    const max = count ? sorted[count - 1] : 0;
    const errorRatePct = state.totalRequests
      ? (state.serverErrors / state.totalRequests) * 100
      : 0;

    return {
      status: errorRatePct >= errorRateThresholdPct && state.totalRequests >= minSamplesForErrorAlert ? 'degraded' : 'ok',
      uptimeSeconds: Math.floor((Date.now() - state.startedAt) / 1000),
      requests: {
        total: state.totalRequests,
        clientErrors4xx: state.clientErrors,
        serverErrors5xx: state.serverErrors,
        rateLimited429: state.rateLimited,
        slowRequests: state.slowRequests,
        errorRatePct: Number(errorRatePct.toFixed(2)),
      },
      latencyMs: {
        samples: count,
        avg: Number(avg.toFixed(1)),
        p95: Number(p95.toFixed(1)),
        max: Number(max.toFixed(1)),
        slowThresholdMs,
      },
      memoryMb: {
        rss: Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1)),
        heapUsed: Number((process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(1)),
      },
    };
  }

  return { recordRequest, snapshot };
}

// --- Sliding-Window Rate Limiter (HTTP 429 Too Many Requests) ---
export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  name?: string;
  keyGenerator?: (req: Request) => string;
}

export function createRateLimiter(options: RateLimitOptions) {
  const { windowMs, maxRequests, name = 'api' } = options;
  const keyGenerator =
    options.keyGenerator ||
    ((req: Request) => {
      const fwd = req.headers['x-forwarded-for'];
      const firstFwd = typeof fwd === 'string' ? fwd.split(',')[0].trim() : undefined;
      return req.ip || firstFwd || req.socket?.remoteAddress || 'unknown';
    });

  const hits = new Map<string, number[]>();

  // Periodically prune expired entries so memory stays bounded
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, fresh);
      }
    }
  }, Math.max(windowMs, 30_000));
  cleanupTimer.unref?.();

  return function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
    const now = Date.now();
    const cutoff = now - windowMs;
    const key = keyGenerator(req);
    const recent = (hits.get(key) || []).filter((t) => t > cutoff);

    if (recent.length >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', String(Math.ceil((recent[0] + windowMs) / 1000)));
      logEvent('warn', 'Rate limit exceeded', {
        requestId: (req as any).requestId,
        method: req.method,
        path: req.originalUrl || req.path,
        status: 429,
        ip: key,
        meta: { limiter: name, maxRequests, windowMs, retryAfterSec },
      });
      return res.status(429).json({
        error: 'Too many requests. Please slow down and try again shortly.',
        retryAfterSeconds: retryAfterSec,
      });
    }

    recent.push(now);
    hits.set(key, recent);

    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - recent.length)));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil((now + windowMs) / 1000)));
    return next();
  };
}

// --- Request Logging + Metrics Middleware ---
export function createRequestLogger(metrics: ReturnType<typeof createMetricsTracker>) {
  return function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction) {
    const incomingId = req.headers['x-request-id'];
    const requestId =
      typeof incomingId === 'string' && incomingId.trim().length > 0
        ? incomingId.trim().slice(0, 64)
        : crypto.randomUUID();
    (req as any).requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const start = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number((process.hrtime.bigint() - start) / 1_000_000n);
      const routePath = req.originalUrl || req.path;
      metrics.recordRequest(res.statusCode, durationMs, req.method, routePath);

      // Only log API calls and errors to keep static asset logs clean
      if (routePath.startsWith('/api') || res.statusCode >= 400) {
        const level: LogLevel =
          res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
        logEvent(level, 'http_request', {
          requestId,
          method: req.method,
          path: routePath,
          status: res.statusCode,
          durationMs,
          ip: req.ip || req.socket?.remoteAddress,
        });
      }
    });

    next();
  };
}

export function globalErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  logError('Unhandled server error', err, {
    requestId: (req as any).requestId,
    method: req.method,
    path: req.originalUrl || req.path,
    status: 500,
    ip: req.ip || req.socket?.remoteAddress,
  });

  if (res.headersSent) return;
  res.status(500).json({
    error: 'Internal server error.',
    requestId: (req as any).requestId,
  });
}
