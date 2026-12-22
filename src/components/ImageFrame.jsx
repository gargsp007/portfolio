import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { DURATION, EASE, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/**
 * ImageFrame — bottom-to-top clip-path reveal over slow duration (900ms),
 * plus subtle linear inner scale scrubbed to scroll progress (1.12 -> 1 desktop,
 * 1.08 -> 1 lite). Set scrub={false} or disableScale={true} to keep scale at 1.
 * Clears clipPath and willChange after reveal completes to prevent compositing seams.
 */
export function ImageFrame({
  children,
  delay = 0,
  immediate = false,
  disableScale = false,
  scrub = true,
  className = '',
}) {
  const ref = useRef(null);
  const motionLevel = useMotionLevel();
  const loaderReady = useLoaderReady();
  const inView = useInView(ref, { once: true, amount: 'some' });
  const nearViewport = useInView(ref, { margin: '200px 0px' });
  const [passedOrVisible, setPassedOrVisible] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [wipeDone, setWipeDone] = useState(false);

  useEffect(() => {
    if (!loaderReady) return undefined;
    if (inView || immediate || motionLevel === 'none') {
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
  }, [inView, immediate, motionLevel, loaderReady]);

  const visible =
    motionLevel === 'none' || (loaderReady && (immediate || inView || passedOrVisible));
  const scaleDisabled = disableScale || !scrub || motionLevel === 'none';

  useEffect(() => {
    if (!visible || wipeDone || motionLevel === 'none') return;
    const ms = Math.round((delay + DURATION.base) * 1000) + 200;
    const id = window.setTimeout(() => {
      setWiping(false);
      setWipeDone(true);
    }, ms);
    return () => window.clearTimeout(id);
  }, [visible, wipeDone, delay, motionLevel]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const maxScale = scaleDisabled
    ? 1
    : motionLevel === 'lite'
      ? 1.08
      : 1.12;

  const scale = useTransform(scrollYProgress, [0, 1], [maxScale, 1]);

  if (motionLevel === 'none') {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`.trim()}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`.trim()}>
      <motion.div
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={
          visible
            ? { clipPath: 'inset(0% 0% 0% 0%)' }
            : { clipPath: 'inset(100% 0% 0% 0%)' }
        }
        transition={{ duration: DURATION.base, delay, ease: EASE }}
        onAnimationStart={() => setWiping(true)}
        onAnimationComplete={() => {
          setWiping(false);
          if (visible) setWipeDone(true);
        }}
        style={{
          clipPath: wipeDone ? 'none' : undefined,
          willChange: wiping ? 'clip-path' : 'auto',
        }}
        className="overflow-hidden"
      >
        {scaleDisabled ? (
          children
        ) : (
          <motion.div
            style={{
              scale,
              transformOrigin: 'center center',
              willChange: nearViewport ? 'transform' : 'auto',
            }}
          >
            {children}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
