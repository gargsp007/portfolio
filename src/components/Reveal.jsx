import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { DURATION, EASE, VIEWPORT, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/**
 * Text reveal: opacity + translateY once on scroll.
 * Includes a scroll-past check so elements skipped during fast scrolling
 * never remain stuck at opacity: 0.
 * Disabled automatically under prefers-reduced-motion.
 */
export function Reveal({ children, delay = 0, y = 20, className = '' }) {
  const ref = useRef(null);
  const motionLevel = useMotionLevel();
  const loaderReady = useLoaderReady();
  const inView = useInView(ref, VIEWPORT);
  const [passedOrVisible, setPassedOrVisible] = useState(false);

  useEffect(() => {
    if (!loaderReady) return undefined;
    if (inView || motionLevel === 'none') {
      setPassedOrVisible(true);
      return undefined;
    }
    const check = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight && rect.height > 0) {
        setPassedOrVisible(true);
      }
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('reveal:refresh', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('reveal:refresh', check);
    };
  }, [inView, motionLevel, loaderReady]);

  if (motionLevel === 'none') {
    return <div className={className}>{children}</div>;
  }

  const visible = loaderReady && (inView || passedOrVisible);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: DURATION.base, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
