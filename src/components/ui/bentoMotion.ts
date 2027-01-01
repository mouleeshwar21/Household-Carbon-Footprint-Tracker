import type React from 'react';

export const BENTO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const bentoContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

export const bentoCardVariants = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.975,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.44,
      ease: BENTO_EASE,
    },
  },
};

export const bentoRowContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.14,
    },
  },
};

export const bentoRowVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.32,
      ease: BENTO_EASE,
    },
  },
};

export const shimmerDelayStyle = (ms: number): React.CSSProperties =>
  ({ '--reveal-delay': `${ms}ms` }) as React.CSSProperties;
