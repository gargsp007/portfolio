import { useRef } from 'react';
import { motion, useInView } from 'motion/react';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Reveals figures once on scroll using a left-to-right clip-path wipe.
 */
export function ClipReveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={
          inView
            ? { clipPath: 'inset(0 0% 0 0)' }
            : { clipPath: 'inset(0 100% 0 0)' }
        }
        transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}
