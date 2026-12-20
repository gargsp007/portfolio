import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { DrawRule, ImageFrame, Reveal, ScrubWords, Section } from '../components';
import { about, isPending, site } from '../data/sampleContent';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

/* global __HAS_ABOUT_2__ */

function PendingInline({ text }) {
  return (
    <span className="label text-ink underline decoration-coral decoration-[1.5px] underline-offset-4">
      {text}
    </span>
  );
}

/**
 * 04 About — Sand section; natural-proportion uncropped portrait on left
 * (6 cols desktop with sticky balance when shorter than right column),
 * ScrubWords pull sentence, two paragraphs, and sage "Right now" panel on right.
 */
export function About() {
  const [first, second] = about.paragraphs;
  const { graduationYears, cgpa } = about.education;
  const { portrait } = about;

  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const photoColRef = useRef(null);
  const rightColRef = useRef(null);
  const panelRef = useRef(null);
  const panelInView = useInView(panelRef, VIEWPORT);
  const hasAbout2 =
    typeof __HAS_ABOUT_2__ !== 'undefined' ? Boolean(__HAS_ABOUT_2__) : false;

  const [stickyPhoto, setStickyPhoto] = useState(false);
  const [matchMinHeight, setMatchMinHeight] = useState(null);

  const measureColumns = useCallback(() => {
    if (window.innerWidth < 1024 || !photoColRef.current || !rightColRef.current) {
      setStickyPhoto(false);
      setMatchMinHeight(null);
      return;
    }
    const photoH = photoColRef.current.getBoundingClientRect().height;
    const rightNaturalH = rightColRef.current.scrollHeight;
    if (photoH > 0 && photoH < rightNaturalH) {
      setStickyPhoto(true);
      setMatchMinHeight(null);
    } else if (photoH > rightNaturalH) {
      setStickyPhoto(false);
      setMatchMinHeight(Math.round(photoH));
    } else {
      setStickyPhoto(false);
      setMatchMinHeight(null);
    }
  }, []);

  useEffect(() => {
    let resizeTimer = null;
    const run = () => requestAnimationFrame(measureColumns);
    run();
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
  }, [measureColumns]);

  const rows = (about.now || [])
    .map((item) => {
      if (item.type === 'studying') {
        if (!item.value && !graduationYears) return null;
        return {
          label: item.label,
          content: (
            <>
              {item.value},{' '}
              {isPending(graduationYears) ? (
                <PendingInline text={graduationYears} />
              ) : (
                graduationYears
              )}
              {cgpa?.show ? (
                <>
                  , CGPA{' '}
                  {isPending(cgpa.value) ? (
                    <PendingInline text={cgpa.value} />
                  ) : (
                    cgpa.value
                  )}
                </>
              ) : null}
            </>
          ),
        };
      }
      if (!item.value || String(item.value).trim() === '') return null;
      return {
        label: item.label,
        content: item.value,
      };
    })
    .filter(Boolean);

  const aspectRatioValue = `${portrait.width} / ${portrait.height}`;

  return (
    <Section id="about" variant="sand" rail="04 / ABOUT">
      <div className="grid grid-cols-1 md:grid-cols-12 md:items-start gap-y-8 md:gap-x-10 lg:gap-x-12">
        {/* Left: 5 cols tablet, 6 cols desktop; natural proportions, no crop, sticky when shorter */}
        <div
          ref={photoColRef}
          className={`md:col-span-5 lg:col-span-6 relative ${
            stickyPhoto ? 'lg:sticky lg:top-24' : ''
          }`.trim()}
        >
          <div
            style={{
              maxWidth: `calc(75svh * ${portrait.width} / ${portrait.height})`,
            }}
            className="w-full md:!max-w-none mr-auto relative"
          >
            <ImageFrame scrub={false}>
              <div
                style={{ aspectRatio: aspectRatioValue }}
                className="w-full rounded-[6px] overflow-hidden border border-rule bg-sage"
              >
                <img
                  src={portrait.src}
                  alt={portrait.alt || site.name}
                  width={portrait.width}
                  height={portrait.height}
                  loading="lazy"
                  decoding="async"
                  onLoad={measureColumns}
                  style={{ aspectRatio: aspectRatioValue }}
                  className="block w-full h-auto object-contain"
                />
              </div>
            </ImageFrame>

            {hasAbout2 && (
              <div className="hidden md:block absolute -right-[5.3%] -bottom-[3.8%] w-[38%] z-10">
                <ImageFrame scrub={false}>
                  <div className="rounded-[6px] overflow-hidden border border-rule bg-sage">
                    <img
                      src="/about-2.jpg"
                      alt={`${site.name}, second portrait`}
                      width={480}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="block w-full h-auto object-contain"
                    />
                  </div>
                </ImageFrame>
              </div>
            )}
          </div>
        </div>

        {/* Right: 7 cols tablet, 5 cols desktop (cols 8-12 with col 7 gap) */}
        <div
          ref={rightColRef}
          style={
            matchMinHeight ? { minHeight: `${matchMinHeight}px` } : undefined
          }
          className="md:col-span-7 lg:col-start-8 lg:col-span-5 flex flex-col justify-between gap-12 min-w-0"
        >
          <div>
            <ScrubWords
              as="h2"
              text={about.pullSentence}
              className="m-0 font-display font-bold text-[clamp(30px,8vw,40px)] md:text-[clamp(30px,4.2vw,44px)] lg:text-[clamp(32px,3.6vw,56px)] leading-[1.05] tracking-[-0.02em] text-ink [text-wrap:balance]"
            />

            <div className="mt-8 space-y-5">
              <Reveal delay={0}>
                <p className="m-0 font-sans text-[17px] md:text-[18px] leading-[1.65] text-ink max-w-[52ch] [text-wrap:pretty]">
                  {first.prefix}
                  {isPending(first.pendingYear) ? (
                    <PendingInline text={first.pendingYear} />
                  ) : (
                    first.pendingYear
                  )}
                  {first.suffix}
                </p>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="m-0 font-sans text-[17px] md:text-[18px] leading-[1.65] text-ink max-w-[52ch] [text-wrap:pretty]">
                  {second.text}
                </p>
              </Reveal>
            </div>
          </div>

          {/* Sage "Right now" panel */}
          <div ref={panelRef} className="w-full">
            <motion.div
              initial={
                reduced ? false : { clipPath: 'inset(0 100% 0 0)' }
              }
              animate={
                reduced || panelInView
                  ? { clipPath: 'inset(0 0% 0 0)' }
                  : { clipPath: 'inset(0 100% 0 0)' }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: DURATION.base, ease: EASE }
              }
              className="bg-sage rounded-[6px] p-6 lg:p-[clamp(24px,2.5vw,36px)] w-full text-ink"
            >
              <motion.h3
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={
                  reduced || panelInView
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: DURATION.base, delay: 0.08, ease: EASE }
                }
                className="m-0 font-display font-bold text-[24px] leading-[1.15] tracking-[-0.02em] text-ink mb-4"
              >
                Right now
              </motion.h3>

              <div>
                {rows.map((row, idx) => (
                  <div key={row.label}>
                    <DrawRule
                      delay={0.1 + idx * STAGGER.rows}
                      className="border-ink/25"
                    />
                    <motion.div
                      initial={reduced ? false : { opacity: 0, y: 12 }}
                      animate={
                        reduced || panelInView
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 12 }
                      }
                      transition={
                        reduced
                          ? { duration: 0 }
                          : {
                              duration: DURATION.base,
                              delay: 0.12 + idx * STAGGER.rows,
                              ease: EASE,
                            }
                      }
                      className="py-[14px] md:py-4 flex flex-col gap-3 md:flex-row md:items-baseline md:gap-6"
                    >
                      <div className="label text-[12px] md:text-[13px] text-ink md:w-[34%] lg:w-[30%] shrink-0">
                        {row.label}
                      </div>
                      <div className="font-sans text-[18px] leading-[1.5] text-ink flex-1 min-w-0">
                        {row.content}
                      </div>
                    </motion.div>
                  </div>
                ))}
                <DrawRule
                  delay={0.1 + rows.length * STAGGER.rows}
                  className="border-ink/25"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Section>
  );
}
