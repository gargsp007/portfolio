import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { DrawRule } from '../components';
import { site } from '../data/sampleContent';
import { SAMPLE_MODE } from '../data/config';
import { DURATION, EASE, STAGGER, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/* global __BUILD_DATE__ */

const WORDMARK_LETTERS = 'Sparsh Garg'.split('');

/**
 * v2 Footer on sand:
 * Nav row -> fitted full-width Sparsh Garg wordmark -> DrawRule -> 2-part credit line.
 */
export function Footer() {
  const ref = useRef(null);
  const wordmarkWrapRef = useRef(null);
  const wordmarkMeasureRef = useRef(null);
  const location = useLocation();
  const loaderReady = useLoaderReady();
  const inView = useInView(ref, { once: true, amount: 'some' });
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const [wordmarkPx, setWordmarkPx] = useState(null);
  const [lettersDone, setLettersDone] = useState(Boolean(reduced));

  const buildDate =
    typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : 'December 2026';

  const showResume = Boolean(site.resumeUrl) || SAMPLE_MODE;
  const isHome = location.pathname === '/';

  const footerLinks = [
    { id: 'work', label: 'Work', hash: '#work', route: '/#work' },
    { id: 'experience', label: 'Experience', hash: '#experience', route: '/#experience' },
    ...(showResume ? [{ id: 'resume', label: 'Resume', route: '/resume' }] : []),
    { id: 'about', label: 'About', hash: '#about', route: '/#about' },
    { id: 'contact', label: 'Contact', route: '/contact' },
  ];

  const fitWordmark = useCallback(() => {
    const wrap = wordmarkWrapRef.current;
    const measure = wordmarkMeasureRef.current;
    if (!wrap || !measure) return;

    const targetWidth = wrap.clientWidth;
    if (!targetWidth) return;

    const refSize = 100;
    measure.style.fontSize = `${refSize}px`;
    const measuredWidth = measure.getBoundingClientRect().width || measure.scrollWidth;
    if (!measuredWidth) return;

    let fitted = (refSize * targetWidth) / measuredWidth;
    const projected = (measuredWidth * fitted) / refSize;
    if (projected > targetWidth) {
      fitted = (fitted * targetWidth) / projected;
    }
    setWordmarkPx(Math.floor(fitted * 10) / 10);
  }, []);

  useLayoutEffect(() => {
    fitWordmark();
  }, [fitWordmark]);

  useEffect(() => {
    let resizeTimer = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(fitWordmark, 150);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(fitWordmark);
    }
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
    };
  }, [fitWordmark]);

  const visible = reduced || (loaderReady && inView);

  useEffect(() => {
    if (!visible || lettersDone) return undefined;
    const ms =
      Math.round((DURATION.base + (WORDMARK_LETTERS.length - 1) * STAGGER.letters) * 1000) +
      100;
    const id = window.setTimeout(() => setLettersDone(true), ms);
    return () => window.clearTimeout(id);
  }, [visible, lettersDone]);

  const handleHashClick = (e, hash) => {
    if (!isHome || !hash) return;
    e.preventDefault();
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    if (window.__lenis && typeof window.__lenis.scrollTo === 'function') {
      window.__lenis.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <footer
      ref={ref}
      className="w-full bg-sand text-ink overflow-x-clip pt-[clamp(72px,10vw,140px)] pb-[calc(32px+env(safe-area-inset-bottom,0px))]"
    >
      <div className="editorial-container text-left">
        {/* 1. Footer Nav Row */}
        <motion.nav
          aria-label="Footer navigation"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: DURATION.base, ease: EASE }}
          className="flex flex-wrap items-center gap-y-3 gap-x-6 md:gap-7"
        >
          {footerLinks.map((item) => {
            const isCurrent =
              (item.route === '/resume' && location.pathname === '/resume') ||
              (item.route === '/contact' && location.pathname === '/contact');

            if (isHome && item.hash) {
              return (
                <a
                  key={item.id}
                  href={item.hash}
                  onClick={(e) => handleHashClick(e, item.hash)}
                  className="min-h-[48px] inline-flex items-center font-label font-medium text-[13px] leading-[1.4] tracking-[0.08em] uppercase text-ink nav-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                >
                  {item.label}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                to={item.route}
                aria-current={isCurrent ? 'location' : undefined}
                className="min-h-[48px] inline-flex items-center font-label font-medium text-[13px] leading-[1.4] tracking-[0.08em] uppercase text-ink nav-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
              >
                {item.label}
              </Link>
            );
          })}
        </motion.nav>

        {/* 2. Fitted Full-Width Wordmark */}
        <div
          ref={wordmarkWrapRef}
          aria-hidden="true"
          className="mt-8 relative w-full select-none"
        >
          {/* Off-flow width measurer */}
          <span
            ref={wordmarkMeasureRef}
            className="invisible pointer-events-none absolute left-0 top-0 font-display font-extrabold tracking-[-0.035em] leading-[0.85] whitespace-nowrap"
          >
            Sparsh Garg
          </span>

          <div
            style={{
              fontSize: wordmarkPx ? `${wordmarkPx}px` : 'clamp(2.75rem, 13vw, 11.5rem)',
              marginLeft: '-0.03em',
            }}
            className="font-display font-extrabold leading-[0.85] tracking-[-0.035em] text-ink/14 whitespace-nowrap pb-[0.2em]"
          >
            {reduced || lettersDone
              ? 'Sparsh Garg'
              : WORDMARK_LETTERS.map((char, idx) => (
                  <span
                    key={`${char}-${idx}`}
                    className="inline-block overflow-hidden align-bottom pb-[0.2em] -mb-[0.2em]"
                  >
                    <motion.span
                      className="inline-block"
                      initial={{ y: '110%' }}
                      animate={visible ? { y: '0%' } : { y: '110%' }}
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
        </div>

        {/* 3. Hairline & Credit Line */}
        <div className="mt-6">
          <DrawRule />
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{
              duration: DURATION.base,
              delay: reduced ? 0 : 0.12,
              ease: EASE,
            }}
            className="mt-5 mb-0 max-w-none label text-[12px] md:text-[13px] text-mute flex flex-col md:flex-row md:flex-wrap gap-2 md:gap-0"
          >
            <span>© 2026 Sparsh Garg · Jodhpur, India</span>
            <span className="hidden md:inline">&nbsp;·&nbsp;</span>
            <span>
              Set in Bricolage Grotesque, Hanken Grotesk and Geist · Last updated{' '}
              {buildDate}
            </span>
          </motion.p>
        </div>
      </div>
    </footer>
  );
}
