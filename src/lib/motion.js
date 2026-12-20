import { useEffect, useState } from 'react';

/**
 * Shared editorial motion tokens.
 * Single easing curve, unified durations, staggers, and viewport triggers.
 */
export const EASE = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.25,
  base: 0.6,
  slow: 0.9,
};

export const STAGGER = {
  lines: 0.09,
  words: 0.04,
  letters: 0.03,
  rows: 0.09,
};

export const VIEWPORT = {
  once: true,
  amount: 'some',
};

function computeMotionLevel() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'full';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'none';
  }
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const isNarrow = window.innerWidth < 768;
  if (isCoarse || isNarrow) return 'lite';
  return 'full';
}

/**
 * Single hook for gating scroll-linked and reveal motion across the site.
 * Returns:
 * - "full": desktop with fine pointer and no reduced-motion preference
 * - "lite": viewport < 768px or coarse pointer
 * - "none": prefers-reduced-motion: reduce
 */
export function useMotionLevel() {
  const [level, setLevel] = useState(computeMotionLevel);

  useEffect(() => {
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseMq = window.matchMedia('(pointer: coarse)');
    let resizeTimer = null;

    const update = () => setLevel(computeMotionLevel());
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(update, 150);
    };

    reducedMq.addEventListener('change', update);
    coarseMq.addEventListener('change', update);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      reducedMq.removeEventListener('change', update);
      coarseMq.removeEventListener('change', update);
      window.removeEventListener('resize', onResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
    };
  }, []);

  return level;
}
