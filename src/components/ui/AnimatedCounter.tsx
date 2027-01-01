import React, { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  className?: string;
  countUpOnMount?: boolean;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  decimals = 1,
  durationMs = 560,
  prefix = '',
  suffix = '',
  locale = 'en-US',
  className = '',
  countUpOnMount = true,
}) => {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [displayVal, setDisplayVal] = useState<number>(() =>
    countUpOnMount && !prefersReduced ? 0 : value
  );
  const prevRef = useRef<number>(countUpOnMount && !prefersReduced ? 0 : value);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = value;
    if (prefersReduced || Math.abs(endVal - startVal) < 0.001) {
      setDisplayVal(endVal);
      prevRef.current = endVal;
      return;
    }

    let rafId: number;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Out-expo curve for crisp, fast-start silky settle
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startVal + (endVal - startVal) * eased;
      setDisplayVal(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayVal(endVal);
        prevRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, prefersReduced]);

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(displayVal);

  return (
    <span className={`font-mono tabular-nums inline-block ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
