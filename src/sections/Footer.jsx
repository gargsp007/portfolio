import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { DrawRule } from '../components';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

/* global __BUILD_DATE__ */

const WORDMARK_LETTERS = 'Sparsh Garg'.split('');

/**
 * v2 Footer on sand: letter-staggered Bricolage 800 wordmark + 12px label line.
 */
export function Footer() {
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const buildDate =
    typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : 'December 2026';

  return (
    <footer ref={ref} className="w-full bg-sand text-ink overflow-x-clip">
      <div className="editorial-container pt-14 md:pt-20 pb-8 text-left">
        <div
          aria-hidden="true"
          className="font-display font-extrabold text-[clamp(2.75rem,11.5vw,9.5rem)] leading-[0.95] tracking-[-0.03em] text-ink/12 select-none whitespace-nowrap overflow-hidden"
        >
          {reduced
            ? 'Sparsh Garg'
            : WORDMARK_LETTERS.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className="inline-block overflow-hidden align-bottom"
                >
                  <motion.span
                    className="inline-block"
                    initial={{ y: '110%' }}
                    animate={inView ? { y: '0%' } : { y: '110%' }}
                    transition={{
                      duration: DURATION.base,
                      delay: idx * STAGGER.letters,
                      ease: EASE,
                    }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                </span>
              ))}
        </div>

        <div className="mt-8">
          <DrawRule />
          <motion.p
            initial={reduced ? false : { opacity: 0 }}
            animate={reduced || inView ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              duration: DURATION.base,
              delay: reduced ? 0 : 0.2,
              ease: EASE,
            }}
            className="mt-6 mb-0 max-w-none label text-[12px] text-mute"
          >
            © 2026 Sparsh Garg · Jodhpur, India · Set in Bricolage Grotesque,
            Hanken Grotesk and Geist. · Last updated {buildDate} ·{' '}
            <Link
              to="/contact"
              className="text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
            >
              Contact
            </Link>
          </motion.p>
        </div>
      </div>
    </footer>
  );
}
