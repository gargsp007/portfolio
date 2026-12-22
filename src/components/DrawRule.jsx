import { useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { DURATION, EASE, VIEWPORT, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/**
 * 1px hairline rule that draws left-to-right (scaleX 0 -> 1) when entering view.
 */
export function DrawRule({ delay = 0, className = '' }) {
  const ref = useRef(null);
  const motionLevel = useMotionLevel();
  const loaderReady = useLoaderReady();
  const inView = useInView(ref, VIEWPORT);
  const [drawing, setDrawing] = useState(false);

  if (motionLevel === 'none') {
    return (
      <div
        className={`border-t border-rule w-full ${className}`.trim()}
        aria-hidden="true"
      />
    );
  }

  return (
    <div ref={ref} aria-hidden="true" className="w-full">
      <motion.div
        initial={{ scaleX: 0 }}
        animate={loaderReady && inView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: DURATION.base, delay, ease: EASE }}
        onAnimationStart={() => setDrawing(true)}
        onAnimationComplete={() => setDrawing(false)}
        style={{
          originX: 0,
          willChange: drawing ? 'transform' : 'auto',
        }}
        className={`border-t border-rule w-full ${className}`.trim()}
      />
    </div>
  );
}
