import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { hero, site } from '../data/sampleContent';
import { SAMPLE_MODE } from '../data/config';
import { DURATION, EASE, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';
import { reportLoaderPerf } from '../lib/loaderController';
import { NAV_LINKS } from './TopNav';

const EDITORIAL_EASE = EASE;

// Deterministic resting fan arrangements scaled for 2, 3, 4, or 5 cards (desktop/tablet)
const FAN_CONFIGS = {
  2: [
    { rotate: -6, y: 0 },
    { rotate: 6, y: 16 },
  ],
  3: [
    { rotate: -8, y: 12 },
    { rotate: 0, y: 0 },
    { rotate: 8, y: 18 },
  ],
  4: [
    { rotate: -9, y: 0 },
    { rotate: -3, y: 18 },
    { rotate: 3, y: 6 },
    { rotate: 9, y: 24 },
  ],
  5: [
    { rotate: -9, y: 16 },
    { rotate: -4.5, y: 4 },
    { rotate: 0, y: 14 },
    { rotate: 4.5, y: 0 },
    { rotate: 9, y: 22 },
  ],
};

// Mobile centered pair config (~26% rotated bounding-box overlap so faces stay >= 85% visible)
const MOBILE_PAIR_CONFIG = {
  spread: 0.76,
  cards: [
    { xFactor: -0.38, rotate: -5, y: 0 },
    { xFactor: 0.38, rotate: 5, y: 18 },
  ],
};

function getFanConfig(count) {
  if (FAN_CONFIGS[count]) return FAN_CONFIGS[count];
  return Array.from({ length: count }, (_, idx) => {
    const t = count <= 1 ? 0 : (idx / (count - 1)) * 2 - 1;
    return { rotate: t * 9, y: idx % 2 === 0 ? 0 : 14 };
  });
}

function HeroFanCard({ scrollYProgress, maxSpread, children }) {
  const x = useTransform(scrollYProgress, [0, 1], [0, maxSpread]);
  return <motion.div style={{ x }}>{children}</motion.div>;
}

/**
 * Full-bleed single-viewport Hero on paper (#F5F2EA).
 * Desktop/tablet (>= 768px) preserves the merged nav + centered headline + fan.
 * Mobile (< 768px) order: Nav -> Headline -> Small lines -> Name Masthead + Rule
 * -> Centered Photo Pair Stage (flex: 1, container-type: size) -> Bottom-pinned CTA Row.
 */
export function Hero() {
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';
  const loaderReady = useLoaderReady();
  const introActive = reduced || loaderReady;
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const headlineScrollY = useTransform(
    scrollYProgress,
    [0, 1],
    motionLevel === 'none'
      ? ['0svh', '0svh']
      : motionLevel === 'lite'
        ? ['0svh', '-6svh']
        : ['0svh', '-12svh']
  );
  const fanScrollY = useTransform(
    scrollYProgress,
    [0, 1],
    motionLevel === 'full' ? ['0svh', '6svh'] : ['0svh', '0svh']
  );

  const images = (hero.heroImages || []).slice(0, 5);
  const mobileImages = (hero.heroImages || []).slice(0, 2);
  const desktopConfig = getFanConfig(images.length);

  const [activeIndex, setActiveIndex] = useState(null);
  const [hasHover, setHasHover] = useState(true);
  const [fannedOut, setFannedOut] = useState(Boolean(reduced));
  const [introDone, setIntroDone] = useState(Boolean(reduced));
  const [menuOpen, setMenuOpen] = useState(false);

  // Mobile measurement states
  const [mobileCardWidth, setMobileCardWidth] = useState(160);
  const [nameFontPx, setNameFontPx] = useState(null);
  const [headlineFontPx, setHeadlineFontPx] = useState(null);
  const [buttonSizeMode, setButtonSizeMode] = useState('default'); // 'compact' | 'default' | 'tall'
  const [tightGaps, setTightGaps] = useState(false);

  const hoverTimerRef = useRef(null);
  const desktopFanRef = useRef(null);
  const mobileHeroRef = useRef(null);
  const mobileHeadlineRef = useRef(null);
  const mobileNameRowRef = useRef(null);
  const sparshWordRef = useRef(null);
  const gargWordRef = useRef(null);
  const mobileStageRef = useRef(null);
  const mobileMenuBtnRef = useRef(null);
  const swipeStartRef = useRef(null);
  const swipeLockRef = useRef(false);
  const didSwipeRef = useRef(false);

  const showResumeBtn = Boolean(site.resumeUrl) || SAMPLE_MODE;

  useEffect(() => {
    setHasHover(window.matchMedia('(hover: hover)').matches);
    const onMenuState = (e) => setMenuOpen(Boolean(e.detail?.open));
    window.addEventListener('mobile-nav-state', onMenuState);
    return () => {
      window.removeEventListener('mobile-nav-state', onMenuState);
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (reduced) {
      setFannedOut(true);
      setIntroDone(true);
      return undefined;
    }
    if (!loaderReady) return undefined;
    if (typeof window.__loaderMark === 'function') {
      window.__loaderMark('hero-intro-start');
    }
    const fanTimer = window.setTimeout(() => setFannedOut(true), 250);
    const doneTimer = window.setTimeout(() => {
      setIntroDone(true);
      if (typeof window.__loaderMark === 'function') {
        window.__loaderMark('hero-complete');
      }
      reportLoaderPerf();
    }, 800);
    return () => {
      window.clearTimeout(fanTimer);
      window.clearTimeout(doneTimer);
    };
  }, [reduced, loaderReady]);

  useEffect(() => {
    if (activeIndex === null) return undefined;

    const handlePointerDown = (event) => {
      const inDesktop = desktopFanRef.current?.contains(event.target);
      const inMobile = mobileStageRef.current?.contains(event.target);
      if (!inDesktop && !inMobile) {
        setActiveIndex(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex]);

  // Fit guarantee for mobile headline, SPARSH/GARG masthead, and centered stage pair
  const measureMobileLayout = useCallback(() => {
    if (
      !mobileHeroRef.current ||
      getComputedStyle(mobileHeroRef.current).display === 'none'
    ) {
      return;
    }

    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const isLandscape = vh < 500;
    const isShort = !isLandscape && vh < 660;

    // 1. Measure baseline headline ("DEVELOPER." fits inside 20px padding, min 36px)
    let hSize = Math.max(36, Math.min(vw * 0.145, vh * 0.088));
    if (isShort) hSize = Math.max(36, hSize * 0.92);

    if (mobileHeadlineRef.current) {
      const maxRowW = vw - 40;
      mobileHeadlineRef.current.style.fontSize = `${hSize}px`;
      for (let i = 0; i < 8; i += 1) {
        if (mobileHeadlineRef.current.scrollWidth <= maxRowW + 1 || hSize <= 36) {
          break;
        }
        hSize = Math.max(36, hSize * 0.96);
        mobileHeadlineRef.current.style.fontSize = `${hSize}px`;
      }
      setHeadlineFontPx(Math.round(hSize * 10) / 10);
    }

    // 2. Fit masthead line (SPARSH + GARG + 16px gap, capped at 0.82 * headline, min 26px)
    let fittedName = null;
    if (
      mobileNameRowRef.current &&
      sparshWordRef.current &&
      gargWordRef.current
    ) {
      const rowEl = mobileNameRowRef.current;
      const rowW = rowEl.getBoundingClientRect().width;
      const refSize = 40;
      rowEl.style.setProperty('--masthead-size', `${refSize}px`);
      const refTotal =
        sparshWordRef.current.getBoundingClientRect().width +
        gargWordRef.current.getBoundingClientRect().width;

      let fitted = refTotal > 0 ? refSize * ((rowW - 16) / refTotal) : refSize;
      fitted = Math.min(fitted, hSize * 0.82);
      fitted = Math.max(26, fitted);
      rowEl.style.setProperty('--masthead-size', `${fitted}px`);

      for (let i = 0; i < 8; i += 1) {
        const gap =
          rowW -
          (sparshWordRef.current.getBoundingClientRect().width +
            gargWordRef.current.getBoundingClientRect().width);
        if (gap >= 12 || fitted <= 26) break;
        fitted = Math.max(26, fitted * 0.97);
        rowEl.style.setProperty('--masthead-size', `${fitted}px`);
      }
      fittedName = Math.round(fitted * 10) / 10;
    }

    // 3. Stage card size: W = min(100cqw / (1 + 0.76), 80cqh / 1.25), min 120px
    // On tall screens where stage spare vertical gap > 64px, grow up to 90cqh / 1.25 then 56px buttons.
    if (mobileStageRef.current) {
      const stageRect = mobileStageRef.current.getBoundingClientRect();
      const stageW = stageRect.width;
      const stageH = stageRect.height;

      if (isLandscape) {
        const landscapeW = Math.max(
          120,
          Math.floor(Math.min((stageW - 18) / (1 + MOBILE_PAIR_CONFIG.spread), vw * 0.26, vh * 0.36))
        );
        setMobileCardWidth(landscapeW);
        setButtonSizeMode('compact');
        setTightGaps(true);
      } else {
        const widthCap = (stageW - 18) / (1 + MOBILE_PAIR_CONFIG.spread);
        let cqhCap = (0.8 * (stageH - 18)) / 1.25;
        let computedW = Math.floor(Math.min(widthCap, cqhCap));
        const cardH = computedW * 1.25 + 18;
        const freeStageGap = (stageH - cardH) / 2;

        if (freeStageGap > 64) {
          cqhCap = (0.9 * (stageH - 18)) / 1.25;
          computedW = Math.floor(Math.min(widthCap, cqhCap));
          const grownFreeGap = (stageH - (computedW * 1.25 + 18)) / 2;
          setButtonSizeMode(grownFreeGap > 64 ? 'tall' : 'default');
          setTightGaps(false);
        } else if (computedW < 120 || isShort) {
          computedW = Math.max(120, computedW);
          setButtonSizeMode('compact');
          setTightGaps(true);
        } else {
          setButtonSizeMode('default');
          setTightGaps(false);
        }

        if (computedW > 0) setMobileCardWidth(Math.max(120, computedW));
      }
    }

    if (fittedName) setNameFontPx(fittedName);

    // 4. Dev-only overflow check (< 12px from left/right edge)
    if (import.meta.env.DEV && heroRef.current) {
      const els = mobileHeroRef.current.querySelectorAll('h1, p, a, button, span');
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.left < 12 || rect.right > vw - 12) {
          if (el.closest('[data-mobile-stage="true"]')) continue;
          console.warn('[Mobile Hero Fit Check] Near edge:', el.textContent?.trim(), {
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            vw,
          });
        }
      }
    }
  }, []);

  useLayoutEffect(() => {
    measureMobileLayout();
  }, [measureMobileLayout]);

  useEffect(() => {
    let resizeTimer = null;
    const run = () => requestAnimationFrame(measureMobileLayout);
    if (document.fonts?.ready) {
      document.fonts.ready.then(run);
    }
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(run, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
    };
  }, [measureMobileLayout]);

  const handleCardMouseEnter = (idx) => {
    if (!hasHover) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      setActiveIndex(idx);
    }, 80);
  };

  const handleCardMouseLeave = () => {
    if (!hasHover) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    setActiveIndex(null);
  };

  const handleCardClick = (idx) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    setActiveIndex((prev) => (prev === idx ? null : idx));
  };

  const handleSwipeStart = (e) => {
    if (swipeLockRef.current) return;
    didSwipeRef.current = false;
    const startX = e.clientX;
    const startY = e.clientY;
    swipeStartRef.current = { x: startX, y: startY };

    const onUp = (upEvent) => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (!swipeStartRef.current || swipeLockRef.current) return;
      const dx = upEvent.clientX - swipeStartRef.current.x;
      const dy = upEvent.clientY - swipeStartRef.current.y;
      swipeStartRef.current = null;

      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
      const count = mobileImages.length;
      if (count < 2) return;

      didSwipeRef.current = true;
      window.setTimeout(() => {
        didSwipeRef.current = false;
      }, 300);

      setActiveIndex((prev) => {
        const current = prev === null ? count - 1 : prev;
        return dx < 0 ? (current + 1) % count : (current - 1 + count) % count;
      });

      if (!reduced) {
        swipeLockRef.current = true;
        window.setTimeout(() => {
          swipeLockRef.current = false;
        }, 450);
      }
    };

    const onCancel = () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      swipeStartRef.current = null;
    };

    window.addEventListener('pointerup', onUp, { once: true });
    window.addEventListener('pointercancel', onCancel, { once: true });
  };

  const openMobileMenu = () => {
    const rect = mobileMenuBtnRef.current?.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('open-mobile-nav', {
        detail: {
          top: rect ? Math.round(rect.top) : 20,
          returnTarget: 'hero',
        },
      })
    );
  };

  const middleIndex = (images.length - 1) / 2;
  const pairHeightPx = Math.round(mobileCardWidth * 1.25 + 18);

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Introduction"
      className="w-full bg-paper text-ink hero-mobile-shell md:h-[100svh] md:min-h-0 md:pb-0 overflow-hidden flex flex-col"
    >
      {/* ==================== MOBILE (< 768px or landscape < 500px height) ==================== */}
      <div
        ref={mobileHeroRef}
        className="hero-mobile-only md:hidden flex-1 flex flex-col min-h-0 px-5 pt-5"
      >
        {/* 1. Nav row */}
        <header className="flex items-center justify-between shrink-0">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }}
            className="min-h-[48px] inline-flex items-center font-display font-bold text-[16px] tracking-[-0.02em] text-ink no-underline"
          >
            {site.name}
          </a>

          <button
            ref={mobileMenuBtnRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-overlay"
            aria-label="Open menu"
            onClick={openMobileMenu}
            className={`min-h-[48px] min-w-[48px] inline-flex items-center justify-end bg-transparent border-0 p-0 font-sans font-medium text-[15px] text-ink cursor-pointer transition-opacity duration-150 ${
              menuOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            Menu
          </button>
        </header>

        {/* 2. Headline (24px below nav row, 16px on tight screens) */}
        <motion.div
          style={{ y: headlineScrollY }}
          className={`${tightGaps ? 'mt-4' : 'mt-6'} flex flex-col items-center text-center shrink-0`}
        >
          <h1
            ref={mobileHeadlineRef}
            style={
              headlineFontPx ? { fontSize: `${headlineFontPx}px` } : undefined
            }
            className="m-0 font-display font-semibold uppercase text-[min(14.5vw,8.8svh)] leading-[0.95] tracking-[-0.02em] text-ink [text-wrap:balance]"
          >
            <span className="sr-only">Sparsh Garg, </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={reduced ? { y: 0 } : { y: '100%' }}
                animate={introActive ? { y: 0 } : { y: '100%' }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.7, delay: 0, ease: EDITORIAL_EASE }
                }
                className="block"
              >
                FULL STACK
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={reduced ? { y: 0 } : { y: '100%' }}
                animate={introActive ? { y: 0 } : { y: '100%' }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.7, delay: 0.09, ease: EDITORIAL_EASE }
                }
                className="block"
              >
                DEVELOPER.
              </motion.span>
            </span>
          </h1>
        </motion.div>

        {/* 3. Small lines (16px below headline, centered) */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={introActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: DURATION.base, delay: 0.12, ease: EDITORIAL_EASE }
          }
          className="mt-4 flex flex-col items-center text-center shrink-0"
        >
          <p className="m-0 font-sans text-[16px] leading-[1.45] text-ink max-w-[30ch]">
            {hero.heroShort}
          </p>
          <p className="mt-[10px] mb-0 label text-[12px] text-mute">
            ({hero.availability})
          </p>
        </motion.div>

        {/* 4. Name Masthead (24px below small lines, 16px on tight screens) + 1px hairline */}
        <div className={`${tightGaps ? 'mt-4' : 'mt-6'} shrink-0 flex flex-col`}>
          <div
            ref={mobileNameRowRef}
            style={
              nameFontPx ? { '--masthead-size': `${nameFontPx}px` } : undefined
            }
            className="flex items-baseline justify-between w-full overflow-visible"
          >
            <motion.span
              ref={sparshWordRef}
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0, x: -24 }}
              animate={introActive ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: DURATION.base, delay: 0.25, ease: EDITORIAL_EASE }
              }
              style={{ fontSize: 'var(--masthead-size, 36px)' }}
              className="font-display font-light uppercase tracking-[0.02em] leading-[0.9] whitespace-nowrap overflow-visible text-ink select-none"
            >
              SPARSH
            </motion.span>
            <motion.span
              ref={gargWordRef}
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0, x: 24 }}
              animate={introActive ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: DURATION.base, delay: 0.25, ease: EDITORIAL_EASE }
              }
              style={{ fontSize: 'var(--masthead-size, 36px)' }}
              className="font-display font-light uppercase tracking-[0.02em] leading-[0.9] whitespace-nowrap overflow-visible text-ink select-none"
            >
              GARG
            </motion.span>
          </div>

          <motion.div
            initial={reduced ? false : { scaleX: 0 }}
            animate={introActive ? { scaleX: 1 } : { scaleX: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: DURATION.base, delay: 0.4, ease: EDITORIAL_EASE }
            }
            style={{ originX: 0 }}
            className="mt-[10px] border-t border-[rgba(26,25,22,0.28)] w-full"
            aria-hidden="true"
          />
        </div>

        {/* 5. Stage (flex: 1, min-height: 0, container-type: size): Centered Photo Pair */}
        <div
          ref={mobileStageRef}
          data-mobile-stage="true"
          className={`hero-mobile-stage flex-1 min-h-0 flex items-center justify-center ${
            tightGaps ? 'py-4' : 'py-5'
          }`}
        >
          <div
            onPointerDown={handleSwipeStart}
            style={{
              height: `${pairHeightPx}px`,
              touchAction: 'pan-y',
            }}
            className="relative w-full"
          >
            {mobileImages.map((img, idx) => {
              const cfg = MOBILE_PAIR_CONFIG.cards[idx] || {
                xFactor: 0,
                rotate: 0,
                y: 0,
              };
              const isActive = activeIndex === idx;
              const baseX = cfg.xFactor * mobileCardWidth;

              let neighbourShiftX = 0;
              if (activeIndex !== null && !isActive && !reduced) {
                neighbourShiftX = idx < activeIndex ? -16 : 16;
              }

              const targetX = reduced
                ? baseX
                : fannedOut
                  ? baseX + neighbourShiftX
                  : 0;
              const targetY = reduced
                ? cfg.y
                : isActive
                  ? -12
                  : fannedOut
                    ? cfg.y
                    : 0;
              const targetRotate = reduced
                ? cfg.rotate
                : isActive
                  ? 0
                  : fannedOut
                    ? cfg.rotate
                    : 0;
              const targetScale = reduced ? 1 : isActive ? 1.05 : 1;

              return (
                <motion.button
                  key={`mobile-${img.src}`}
                  type="button"
                  aria-label={img.alt}
                  aria-pressed={isActive}
                  onClick={() => handleCardClick(idx)}
                  initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                  animate={{
                    opacity: reduced || fannedOut ? 1 : 0,
                    x: targetX,
                    y: targetY,
                    rotate: targetRotate,
                    scale: targetScale,
                  }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: introDone ? 0.45 : 0.6,
                          delay: introDone ? 0 : idx * 0.09,
                          ease: EDITORIAL_EASE,
                        }
                  }
                  style={{
                    left: '50%',
                    top: 0,
                    marginLeft: `${-mobileCardWidth / 2}px`,
                    width: `${mobileCardWidth}px`,
                    zIndex: isActive ? 50 : 10 + idx,
                  }}
                  className="absolute block p-0 bg-paper rounded-[4px] border border-rule overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4 aspect-[4/5]"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    width={img.width || 800}
                    height={img.height || 1000}
                    loading="eager"
                    decoding="async"
                    style={{
                      objectPosition:
                        img.mobileObjectPosition || img.objectPosition || '50% 22%',
                    }}
                    className="block w-full h-full object-cover pointer-events-none"
                  />
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* 6. CTA Row (pinned to bottom of hero, 20px above safe-area bottom padding) */}
        <div
          role="group"
          aria-label="Primary actions"
          className="hero-mobile-cta shrink-0 mb-5 flex flex-wrap items-center justify-center gap-3 max-w-full"
        >
          <motion.a
            href="/#work"
            onClick={(e) => {
              e.preventDefault();
              const target = document.getElementById('work');
              if (!target) return;
              if (window.__lenis && !reduced) {
                window.__lenis.scrollTo(target, { offset: 0 });
              } else {
                target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
              }
            }}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={introActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: DURATION.base, delay: 0.42, ease: EDITORIAL_EASE }
            }
            className={`${
              buttonSizeMode === 'compact'
                ? 'min-h-[48px]'
                : buttonSizeMode === 'tall'
                  ? 'min-h-[56px]'
                  : 'min-h-[52px]'
            } px-[18px] min-[375px]:px-[22px] inline-flex items-center justify-center rounded-[6px] bg-ink text-paper border-[1.5px] border-ink font-sans font-semibold text-[16px] tracking-normal leading-none no-underline transition-colors duration-[120ms] active:bg-coral active:border-coral active:text-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4`}
          >
            View case studies
          </motion.a>

          {showResumeBtn && (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={introActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: DURATION.base, delay: 0.48, ease: EDITORIAL_EASE }
              }
            >
              <Link
                to="/resume"
                className={`${
                  buttonSizeMode === 'compact'
                    ? 'min-h-[48px]'
                    : buttonSizeMode === 'tall'
                      ? 'min-h-[56px]'
                      : 'min-h-[52px]'
                } px-[18px] min-[375px]:px-[22px] inline-flex items-center justify-center rounded-[6px] bg-transparent text-ink border-[1.5px] border-ink font-sans font-semibold text-[16px] tracking-normal leading-none no-underline transition-colors duration-[120ms] active:bg-coral active:border-coral active:text-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4`}
              >
                Resume
              </Link>
            </motion.div>
          )}
        </div>
      </div>

      {/* ==================== DESKTOP & TABLET (>= 768px, UNTOUCHED) ==================== */}
      <div className="hero-desktop-only hidden md:flex editorial-container h-full flex-col pt-7 pb-[5svh]">
        {/* Merged 3-part Nav Row */}
        <motion.header
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={introActive ? { opacity: 1 } : { opacity: 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 0.25, ease: EDITORIAL_EASE }
          }
          className="relative z-30 flex items-center justify-between gap-4 shrink-0"
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({
                top: 0,
                behavior: reduced ? 'auto' : 'smooth',
              });
            }}
            className="min-h-[48px] inline-flex items-center font-display font-bold text-[18px] tracking-[-0.02em] text-ink no-underline"
          >
            {site.name}
          </a>

          <nav
            aria-label="Hero navigation"
            className="flex items-center gap-6 lg:gap-8 absolute left-1/2 -translate-x-1/2"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className="min-h-[48px] inline-flex items-center font-sans text-[15px] uppercase tracking-[0.04em] text-ink nav-wipe-link"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            to="/contact"
            className="inline-flex min-h-[48px] items-center font-sans text-[15px] uppercase tracking-[0.04em] text-ink nav-wipe-link"
          >
            Contact me
          </Link>
        </motion.header>

        {/* Centered Headline */}
        <motion.div
          style={{ y: headlineScrollY }}
          className="relative z-20 flex flex-col items-center text-center mt-[4svh] shrink-0"
        >
          <h1 className="m-0 font-display font-semibold uppercase md:text-[min(8vw,11svh)] lg:text-[min(8vw,12svh)] leading-[0.95] tracking-[-0.02em] text-ink [text-wrap:balance]">
            <span className="sr-only">Sparsh Garg, </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={reduced ? { y: 0 } : { y: '100%' }}
                animate={introActive ? { y: 0 } : { y: '100%' }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.7, delay: 0, ease: EDITORIAL_EASE }
                }
                className="block"
              >
                FULL STACK
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={reduced ? { y: 0 } : { y: '100%' }}
                animate={introActive ? { y: 0 } : { y: '100%' }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.7, delay: 0.09, ease: EDITORIAL_EASE }
                }
                className="block"
              >
                DEVELOPER.
              </motion.span>
            </span>
          </h1>
        </motion.div>

        {/* Lower Zone: Photo Fan + Flanking Name Words */}
        <motion.div
          style={{ y: fanScrollY }}
          className="relative z-10 mt-[4svh] px-6"
        >
          <div className="flex items-end justify-center">
            <motion.div
              aria-hidden="true"
              initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
              animate={introActive ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.6, delay: 0.45, ease: EDITORIAL_EASE }
              }
              className="mr-8 lg:mr-12 -translate-y-[8svh] font-display font-light uppercase tracking-[0.02em] text-[min(6vw,9svh)] lg:text-[min(6vw,10svh)] leading-none text-ink text-right select-none shrink-0"
            >
              SPARSH
            </motion.div>

            <div
              ref={desktopFanRef}
              onMouseLeave={handleCardMouseLeave}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setActiveIndex(null);
                }
              }}
              className="relative flex items-end justify-center pt-5"
            >
              {images.map((img, idx) => {
                const cfg = desktopConfig[idx] || { rotate: 0, y: 0 };
                const isActive = activeIndex === idx;
                const pileShiftPercent = (middleIndex - idx) * 65;

                let neighbourShiftX = 0;
                if (activeIndex !== null && !isActive && !reduced) {
                  neighbourShiftX = idx < activeIndex ? -28 : 28;
                }

                const targetRotate = reduced
                  ? cfg.rotate
                  : isActive
                    ? 0
                    : fannedOut
                      ? cfg.rotate
                      : 0;
                const targetY = reduced
                  ? cfg.y
                  : isActive
                    ? -20
                    : fannedOut
                      ? cfg.y
                      : 0;
                const targetScale = reduced ? 1 : isActive ? 1.06 : 1;
                const targetX = reduced
                  ? 0
                  : fannedOut
                    ? neighbourShiftX
                    : `${pileShiftPercent}%`;

                const spreadFactor =
                  images.length <= 1
                    ? 0
                    : (idx - middleIndex) / Math.max(1, middleIndex);
                const maxSpread = motionLevel === 'full' ? spreadFactor * 24 : 0;

                return (
                  <HeroFanCard
                    key={img.src}
                    scrollYProgress={scrollYProgress}
                    maxSpread={maxSpread}
                  >
                    <motion.button
                      type="button"
                      aria-label={img.alt}
                      aria-pressed={!hasHover ? isActive : undefined}
                      onMouseEnter={() => handleCardMouseEnter(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => handleCardClick(idx)}
                      initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                      animate={{
                        opacity: reduced || fannedOut ? 1 : 0,
                        x: targetX,
                        y: targetY,
                        rotate: targetRotate,
                        scale: targetScale,
                      }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : {
                              duration: introDone ? 0.45 : 0.6,
                              delay: introDone ? 0 : idx * 0.09,
                              ease: EDITORIAL_EASE,
                            }
                      }
                      style={{ zIndex: isActive ? 50 : 10 + idx }}
                      className={`relative block p-0 bg-paper rounded-[4px] border border-[#D8D2C2] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4 shrink-0 w-[min(30vw,31svh)] lg:w-[min(21vw,36svh)] aspect-[4/5] ${
                        idx > 0
                          ? '-ml-[min(10vw,10.5svh)] lg:-ml-[min(7vw,12svh)]'
                          : ''
                      }`}
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        width={img.width || 800}
                        height={img.height || 1000}
                        loading="eager"
                        decoding="async"
                        style={{
                          objectPosition: img.objectPosition || '50% 20%',
                        }}
                        className="block w-full h-full object-cover pointer-events-none"
                      />
                    </motion.button>
                  </HeroFanCard>
                );
              })}
            </div>

            <motion.div
              aria-hidden="true"
              initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
              animate={introActive ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.6, delay: 0.45, ease: EDITORIAL_EASE }
              }
              className="ml-8 lg:ml-12 -translate-y-[4svh] font-display font-light uppercase tracking-[0.02em] text-[min(6vw,9svh)] lg:text-[min(6vw,10svh)] leading-none text-ink text-left select-none shrink-0"
            >
              GARG
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
