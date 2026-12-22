import { motion, useScroll } from 'motion/react';
import { useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/**
 * Fixed 2px ink line at the very top of the viewport bound to window scroll progress.
 * Hidden on the 404 page, while the opening loader is visible, and under prefers-reduced-motion.
 */
export function ScrollProgress({ hidden = false }) {
  const motionLevel = useMotionLevel();
  const loaderReady = useLoaderReady();
  const { scrollYProgress } = useScroll();

  if (hidden || motionLevel === 'none' || !loaderReady) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress, transformOrigin: 'left center' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-ink z-35 pointer-events-none"
    />
  );
}
