import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createMetricsTracker,
  createRateLimiter,
  extractErrorSource,
} from '../server/observability';

function mockReq(ip: string, path = '/api/test') {
  return {
    ip,
    path,
    originalUrl: path,
    method: 'GET',
    headers: {},
    socket: { remoteAddress: ip },
  } as any;
}

function mockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown;
  return {
    setHeader(key: string, value: string) {
      headers[key.toLowerCase()] = value;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    headers,
  } as any;
}

describe('Server Observability', () => {
  it('extracts file and line number from Error stack traces', () => {
    const err = new Error('payment failed');
    const source = extractErrorSource(err);
    assert.ok(source, 'expected a source location');
    assert.match(source, /observability\.test\.ts:\d+:\d+$/);
  });

  it('rejects requests over limit with HTTP 429 and Retry-After header', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2, name: 'test' });
    const req = mockReq('203.0.113.10');

    let nextCalls = 0;
    const res1 = mockRes();
    limiter(req, res1, () => {
      nextCalls += 1;
    });
    assert.equal(nextCalls, 1);
    assert.equal(res1.headers['x-ratelimit-remaining'], '1');

    const res2 = mockRes();
    limiter(req, res2, () => {
      nextCalls += 1;
    });
    assert.equal(nextCalls, 2);
    assert.equal(res2.headers['x-ratelimit-remaining'], '0');

    const res3 = mockRes();
    limiter(req, res3, () => {
      nextCalls += 1;
    });
    assert.equal(nextCalls, 2, 'third request must be blocked');
    assert.equal(res3.statusCode, 429);
    assert.ok(Number(res3.headers['retry-after']) >= 1);
  });

  it('tracks response latency, 429s, 5xx errors, and error rate', () => {
    const metrics = createMetricsTracker();
    metrics.recordRequest(200, 12, 'GET', '/api/health');
    metrics.recordRequest(200, 28, 'GET', '/api/health');
    metrics.recordRequest(429, 2, 'POST', '/api/auth/household/login');
    metrics.recordRequest(500, 1500, 'POST', '/api/local-eco-hubs');

    const snap = metrics.snapshot();
    assert.equal(snap.requests.total, 4);
    assert.equal(snap.requests.rateLimited429, 1);
    assert.equal(snap.requests.serverErrors5xx, 1);
    assert.equal(snap.requests.slowRequests, 1);
    assert.equal(snap.latencyMs.max, 1500);
    assert.equal(snap.requests.errorRatePct, 25);
  });
});
