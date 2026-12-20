import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  DrawRule,
  ImageFrame,
  Reveal,
  Section,
  SplitLines,
} from '../components';
import { caseStudy, experience, isPending } from '../data/sampleContent';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

function PendingInline({ text }) {
  return (
    <span className="label text-ink underline decoration-coral decoration-[1.5px] underline-offset-4">
      {text}
    </span>
  );
}

/**
 * 02 Experience — Quiet editorial layout on sand:
 * SplitLines headline, staggered meta/paragraph, DrawRule hairlines,
 * sliding group rows, and wide ImageFrame project screenshot.
 */
export function Experience() {
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';
  const entry = experience[0];
  const heroFigure = caseStudy.heroFigure;
  const hasFigureImage =
    Boolean(heroFigure?.src) && !isPending(heroFigure.src);

  const city = entry.location.replace(/,\s*India$/i, '').trim();

  return (
    <Section id="experience" variant="sand" rail="02 / EXPERIENCE">
      {/* 1 & 2. Headline via SplitLines */}
      <SplitLines
        as="h2"
        text={entry.title}
        className="m-0 font-display font-extrabold text-[clamp(40px,12vw,56px)] md:text-[clamp(44px,9vw,88px)] lg:text-[clamp(44px,7.5vw,112px)] leading-[0.95] tracking-[-0.03em] text-ink max-w-[12ch] [text-wrap:balance]"
      />

      {entry.titleNote ? (
        <div className="mt-3">
          <PendingInline text={entry.titleNote} />
        </div>
      ) : null}

      {/* 3. Meta line (24px gap) */}
      <Reveal delay={0.12} y={12}>
        <p className="mt-6 mb-0 font-sans text-[16px] md:text-[18px] leading-[1.5] text-ink max-w-none">
          <span className="font-semibold">
            {entry.organization}, {city}
          </span>{' '}
          · {entry.mode}
          {entry.datesAndDuration ? (
            <>
              {' '}
              ·{' '}
              {isPending(entry.datesAndDuration) ? (
                <PendingInline text={entry.datesAndDuration} />
              ) : (
                entry.datesAndDuration
              )}
            </>
          ) : null}
        </p>
      </Reveal>

      {/* 4. 1px rule via DrawRule */}
      <div className="mt-10 md:mt-14">
        <DrawRule />
      </div>

      {/* 5. Two columns below the rule */}
      <div className="mt-10 md:mt-12 grid grid-cols-1 md:grid-cols-12 gap-y-8 md:gap-x-10 lg:gap-x-16 items-start">
        {/* Left (cols 1-5): sticky on desktop only */}
        <Reveal
          delay={0.24}
          y={14}
          className="md:col-span-5 lg:sticky lg:top-24 motion-reduce:static"
        >
          <p className="m-0 font-sans text-[18px] md:text-[20px] leading-[1.6] text-ink max-w-[44ch] [text-wrap:pretty]">
            {entry.summary}
          </p>

          <div className="mt-6 md:mt-8">
            <Link
              to={entry.caseStudySlug}
              className="min-h-[48px] inline-flex items-center font-sans text-[17px] text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
            >
              {entry.caseStudyLinkText}
            </Link>
          </div>
        </Reveal>

        {/* Mobile-only divider */}
        <div
          className="md:hidden border-t border-rule w-full"
          aria-hidden="true"
        />

        {/* Right (cols 7-12): WHAT I WORKED ON + 3 grouped rows */}
        <div className="md:col-start-7 md:col-span-6">
          <div className="label text-[12px] md:text-[13px] text-ink mb-4">
            WHAT I WORKED ON
          </div>

          <div className="m-0">
            {(entry.groups || []).map((group, idx) => (
              <div key={group.name}>
                <DrawRule delay={idx * STAGGER.rows} />
                <div className="py-6 md:py-7 flex flex-col md:flex-row md:items-baseline gap-2 md:gap-8">
                  <motion.div
                    initial={reduced ? false : { opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VIEWPORT}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: DURATION.base,
                            delay: idx * STAGGER.rows,
                            ease: EASE,
                          }
                    }
                    className="md:w-[40%] shrink-0 font-display font-bold text-[22px] lg:text-[clamp(24px,2.4vw,34px)] leading-[1.1] tracking-[-0.02em] text-ink"
                  >
                    {group.name}
                  </motion.div>
                  <motion.p
                    initial={reduced ? false : { opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: DURATION.base,
                            delay: idx * STAGGER.rows + 0.12,
                            ease: EASE,
                          }
                    }
                    className="m-0 flex-1 font-sans text-[18px] leading-[1.6] text-ink max-w-none"
                  >
                    {group.items}
                  </motion.p>
                </div>
              </div>
            ))}
            <DrawRule delay={3 * STAGGER.rows} />
          </div>
        </div>
      </div>

      {/* 6. Wide project image using ImageFrame */}
      <div className="mt-12 md:mt-[72px]">
        <Link
          to={entry.caseStudySlug}
          aria-label="MediFlow HMS case study"
          className="group block no-underline text-ink rounded-[6px] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
        >
          <ImageFrame>
            <figure
              aria-label={heroFigure.alt || heroFigure.caption || caseStudy.title}
              className="m-0 rounded-[6px] overflow-hidden border border-rule bg-paper"
            >
              {hasFigureImage ? (
                <img
                  src={heroFigure.src}
                  alt={heroFigure.alt || heroFigure.caption}
                  width={1440}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="block w-full aspect-[4/3] md:aspect-[21/9] object-cover object-left-top transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transform-none"
                />
              ) : (
                <div className="relative w-full aspect-[4/3] md:aspect-[21/9] bg-paper/70 flex flex-col justify-start p-6 md:p-10 overflow-hidden transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transform-none">
                  <div
                    aria-hidden="true"
                    className="font-display font-extrabold text-[clamp(2rem,5vw,4rem)] leading-[0.94] tracking-[-0.03em] text-ink/12 select-none"
                  >
                    {caseStudy.title}
                  </div>
                </div>
              )}
            </figure>
          </ImageFrame>
        </Link>
      </div>
    </Section>
  );
}
