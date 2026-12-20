import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { Section } from '../components';
import { experience, isPending } from '../data/sampleContent';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

const EDITORIAL_EASE = EASE;

const ROLES = [
  'Super Admin',
  'Hospital Admin',
  'Doctor',
  'Receptionist',
  'Nurse',
  'Patient',
];

const FACT_ROWS = [
  {
    id: 'fact-roles',
    numeral: '6',
    label: 'user roles in MediFlow, my main project',
    bgClass: 'bg-coral',
    type: 'roles',
    linkLabel: 'See what each role can access',
    to: '/work/mediflow#roles-and-access',
  },
  {
    id: 'fact-team',
    numeral: '5',
    label: 'person team during the internship',
    bgClass: 'bg-saffron',
    type: 'text',
    detail:
      'I worked on MediFlow alongside four teammates. The case study breaks down which modules were mine and which were shared.',
    linkLabel: 'Read the contribution breakdown',
    to: '/work/mediflow#my-contribution',
  },
  {
    id: 'fact-internship',
    numeral: '1',
    label: 'on-site internship at Developers Street, Agra',
    bgClass: 'bg-sage',
    type: 'pending-experience',
    linkLabel: 'See the experience',
    href: '#experience',
  },
];

function PendingTag({ text }) {
  return (
    <span className="label text-ink underline decoration-ink decoration-[1.5px] underline-offset-4">
      {text}
    </span>
  );
}

/**
 * Interactive expanding fact rows directly below the hero.
 * Only one row open at a time; row 1 open on load.
 */
export function FactsStrip() {
  const [pinnedIndex, setPinnedIndex] = useState(-1);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [canHover, setCanHover] = useState(false);
  const intentTimer = useRef(null);
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  useEffect(() => {
    setCanHover(window.matchMedia('(hover: hover)').matches);
    return () => {
      if (intentTimer.current) window.clearTimeout(intentTimer.current);
    };
  }, []);

  const scheduleHover = (idx) => {
    if (!canHover) return;
    if (intentTimer.current) window.clearTimeout(intentTimer.current);
    intentTimer.current = window.setTimeout(() => {
      setHoveredIndex(idx);
    }, 120);
  };

  const clearHover = () => {
    if (intentTimer.current) window.clearTimeout(intentTimer.current);
    setHoveredIndex(null);
  };

  const toggleRow = (idx) => {
    setHoveredIndex(null);
    setPinnedIndex((prev) => (prev === idx ? -1 : idx));
  };

  const listRef = useRef(null);
  const inView = useInView(listRef, VIEWPORT);

  const activeIndex = hoveredIndex !== null ? hoveredIndex : pinnedIndex;

  return (
    <Section variant="paper">
      <div
        ref={listRef}
        className="border-t border-b border-rule divide-y divide-rule"
      >
        {FACT_ROWS.map((row, idx) => {
          const isOpen = activeIndex === idx;
          const panelId = `${row.id}-panel`;

          return (
            <div
              key={row.id}
              onMouseEnter={() => scheduleHover(idx)}
              onMouseLeave={clearHover}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  clearHover();
                }
              }}
              className="relative overflow-hidden"
            >
              {/* Brand-colored background wipe from left */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  clipPath: isOpen
                    ? 'inset(0 0% 0 0)'
                    : 'inset(0 100% 0 0)',
                }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.45, ease: EDITORIAL_EASE }
                }
                className={`absolute inset-0 ${row.bgClass} pointer-events-none`}
              />

              <div className="relative z-10">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleRow(idx)}
                  onFocus={() => canHover && scheduleHover(idx)}
                  className="w-full min-h-[64px] lg:min-h-[150px] py-5 lg:py-6 px-2 md:px-4 bg-transparent border-0 text-left cursor-pointer grid grid-cols-12 gap-x-4 items-center text-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-[-2px]"
                >
                  <span className="col-span-4 overflow-hidden block">
                    <motion.span
                      initial={reduced ? false : { y: '110%' }}
                      animate={
                        reduced || inView ? { y: '0%' } : { y: '110%' }
                      }
                      transition={
                        reduced
                          ? { duration: 0 }
                          : {
                              duration: DURATION.base,
                              delay: idx * STAGGER.rows,
                              ease: EDITORIAL_EASE,
                            }
                      }
                      className="block font-display font-extrabold text-[clamp(72px,13vw,200px)] leading-[0.85] tracking-[-0.03em] text-ink"
                    >
                      {row.numeral}
                    </motion.span>
                  </span>

                  <motion.span
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={
                      reduced || inView
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 12 }
                    }
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: DURATION.base,
                            delay: idx * STAGGER.rows + 0.12,
                            ease: EDITORIAL_EASE,
                          }
                    }
                    className="col-span-6 lg:col-span-4 font-display font-semibold text-[clamp(18px,2.2vw,32px)] leading-[1.15] tracking-[-0.02em] text-ink"
                  >
                    {row.label}
                  </motion.span>

                  <span
                    aria-hidden="true"
                    className="col-span-2 lg:col-span-4 text-right font-display font-semibold text-[clamp(24px,2.5vw,36px)] leading-none text-ink"
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                {/* Animated detail panel via grid-template-rows */}
                <div
                  id={panelId}
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    transitionDuration: reduced ? '0ms' : '450ms',
                  }}
                  className="grid transition-[grid-template-rows] ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 px-2 md:px-4 pb-6 lg:pb-8">
                      <div className="lg:col-start-5 lg:col-span-7 space-y-4">
                        {row.type === 'roles' && (
                          <p className="m-0 font-sans text-[18px] md:text-[20px] leading-[1.5] text-ink max-w-none">
                            {ROLES.map((role, rIdx) => (
                              <motion.span
                                key={role}
                                initial={false}
                                animate={
                                  isOpen
                                    ? { opacity: 1, y: 0 }
                                    : { opacity: 0, y: 6 }
                                }
                                transition={
                                  reduced
                                    ? { duration: 0 }
                                    : {
                                        duration: 0.35,
                                        delay: isOpen ? rIdx * 0.03 : 0,
                                        ease: EDITORIAL_EASE,
                                      }
                                }
                                className="inline-block"
                              >
                                {role}
                                {rIdx < ROLES.length - 1 ? ',\u00A0' : '.'}
                              </motion.span>
                            ))}
                          </p>
                        )}

                        {row.type === 'text' && (
                          <p className="m-0 font-sans text-[18px] md:text-[20px] leading-[1.5] text-ink max-w-[54ch]">
                            {row.detail}
                          </p>
                        )}

                        {row.type === 'pending-experience' && (
                          <p className="m-0 font-sans text-[18px] md:text-[20px] leading-[1.5] text-ink max-w-[54ch]">
                            {experience[0].title}
                            {experience[0].titleNote ? (
                              <>
                                {' '}
                                <PendingTag text={experience[0].titleNote} />
                              </>
                            ) : null}
                            .{' '}
                            {isPending(experience[0].datesAndDuration) ? (
                              <PendingTag text={experience[0].datesAndDuration} />
                            ) : (
                              <span>{experience[0].datesAndDuration}</span>
                            )}
                            .
                          </p>
                        )}

                        <div>
                          {row.to ? (
                            <Link
                              to={row.to}
                              tabIndex={isOpen ? 0 : -1}
                              className="min-h-[48px] inline-flex items-center font-sans text-[1rem] font-medium text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                            >
                              {row.linkLabel}
                            </Link>
                          ) : (
                            <a
                              href={row.href}
                              tabIndex={isOpen ? 0 : -1}
                              className="min-h-[48px] inline-flex items-center font-sans text-[1rem] font-medium text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                            >
                              {row.linkLabel}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
