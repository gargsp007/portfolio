import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Figure,
  ImageFrame,
  MetaRow,
  Panel,
  PendingValue,
  Reveal,
  SplitLines,
} from '../components';
import {
  ArchitectureDiagram,
  ErDiagram,
  PermissionExplorer,
} from '../case-study';
import { caseStudy, isPending } from '../data/sampleContent';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

const TOC_ITEMS = [
  { id: 'problem', label: '01 Problem' },
  { id: 'contribution', label: '02 My Contribution' },
  { id: 'architecture', label: '03 Architecture' },
  { id: 'roles', label: '04 Roles & Access' },
  { id: 'modules', label: '05 Modules' },
  { id: 'database', label: '06 Database' },
  { id: 'challenges', label: '07 Challenges' },
  { id: 'changes', label: "08 What I'd Change" },
];

function PendingTag({ text }) {
  if (!text) return null;
  return (
    <span className="label text-ink underline decoration-coral decoration-[1.5px] underline-offset-4">
      {text}
    </span>
  );
}

/**
 * Case Study 01 — MediFlow HMS (v2).
 * NOTE: All examples and permission matrices use sample/dummy data only;
 * no real patient or clinical records exist anywhere in this codebase.
 */
export function MediFlowCaseStudy() {
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';
  const {
    meta,
    heroFigure,
    problem,
    contribution,
    architecture,
    workflows,
    database,
    challenges,
    whatIdChange,
    nextCase,
  } = caseStudy;

  const [activeId, setActiveId] = useState(TOC_ITEMS[0].id);

  useEffect(() => {
    const elements = TOC_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter(Boolean);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.05, 0.3] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const hasLiveOrRepo =
    Boolean(meta.links.github) || Boolean(meta.links.live);
  const showLinksRow = hasLiveOrRepo || import.meta.env.DEV;

  const scrollToSection = (event, id) => {
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setActiveId(id);
    }
  };

  return (
    <article className="w-full bg-paper text-ink">
      {/* 1. Opening coral Panel */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 pt-4">
        <Panel
          tint="coral"
          className="p-6 sm:p-8 md:p-12 pb-24 md:pb-28 space-y-8"
        >
          <div className="label text-ink">{caseStudy.eyebrow}</div>

          <div className="space-y-5">
            <SplitLines
              as="h1"
              text={caseStudy.title}
              delay={0.35}
              immediate
              className="m-0 font-display font-extrabold text-[clamp(3rem,11vw,9rem)] leading-[0.92] tracking-[-0.03em] text-ink"
            />
            <Reveal delay={0.45}>
              <p className="m-0 font-sans text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.45] text-ink max-w-[54ch]">
                {caseStudy.sentence}
              </p>
            </Reveal>
          </div>

          <dl className="m-0 border-t border-ink/25">
            <MetaRow
              label="Role"
              className="border-ink/25"
              value={
                <span>
                  {meta.role}
                  {meta.roleNote ? (
                    <>
                      {' '}
                      <PendingTag text={meta.roleNote} />
                    </>
                  ) : null}
                </span>
              }
            />
            <MetaRow label="Stack" className="border-ink/25" value={meta.stack} />
            <MetaRow label="Team" className="border-ink/25" value={meta.team} />
            {meta.period ? (
              <MetaRow
                label="Period"
                className="border-ink/25"
                value={meta.period}
              />
            ) : null}
            {showLinksRow && (
              <MetaRow
                label="Links"
                className="border-ink/25"
                value={
                  hasLiveOrRepo ? (
                    <span className="flex flex-wrap gap-6">
                      {meta.links.github && (
                        <a
                          href={meta.links.github}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          GitHub
                        </a>
                      )}
                      {meta.links.live && (
                        <a
                          href={meta.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Live demo
                        </a>
                      )}
                    </span>
                  ) : (
                    <PendingTag text={meta.links.pendingLabel} />
                  )
                }
              />
            )}
          </dl>
        </Panel>
      </div>

      {/* Overlapping hero figure (~80px overlap, layering only, no shadow) */}
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10 -mt-16 md:-mt-20 relative z-10">
        <ImageFrame immediate>
          <Figure
            number={heroFigure.number}
            projectName={caseStudy.title}
            src={heroFigure.src}
            caption={heroFigure.caption}
            alt={heroFigure.alt}
            sample={Boolean(heroFigure.sample)}
            loading="eager"
          />
        </ImageFrame>
      </div>

      {/* Mobile horizontal sticky contents */}
      <nav
        aria-label="Case study sections"
        className="lg:hidden sticky top-16 z-30 mt-8 bg-paper border-t border-b border-rule px-6 py-1 overflow-x-auto flex items-center gap-6 whitespace-nowrap"
      >
        {TOC_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => scrollToSection(e, item.id)}
              className={`min-h-[48px] inline-flex items-center label no-underline underline-offset-4 ${
                isActive
                  ? 'text-ink underline decoration-ink decoration-2'
                  : 'text-mute hover:text-ink'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Main 12-col layout with desktop sticky TOC + body */}
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10 items-start">
          {/* 2. Desktop Sticky Contents */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <div className="label text-mute mb-4">CONTENTS</div>
            <nav aria-label="Case study sections" className="flex flex-col gap-2">
              {TOC_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className={`py-1 font-sans text-[0.9375rem] no-underline underline-offset-4 ${
                      isActive
                        ? 'text-ink font-medium underline decoration-ink decoration-2'
                        : 'text-mute hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </aside>

          {/* Content Column (9 cols) */}
          <div className="lg:col-span-9 space-y-16 md:space-y-24 min-w-0">
            {/* 3. Problem */}
            <section id="problem" className="scroll-mt-24 space-y-4">
              <div className="label">01 / PROBLEM</div>
              <Reveal>
                <p className="m-0 font-display font-semibold text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.12] tracking-[-0.02em] text-ink max-w-[36ch]">
                  {problem}
                </p>
              </Reveal>
            </section>

            {/* 4. My Contribution (sand) */}
            <section id="contribution" className="scroll-mt-24">
              <span id="my-contribution" className="block scroll-mt-24" />
              <Panel tint="sand" className="space-y-6">
                <div className="label">02 / MY CONTRIBUTION</div>
                <p className="m-0 font-sans text-[1.0625rem] text-ink max-w-[62ch]">
                  {contribution.intro}
                </p>

                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-ink/25">
                      <th scope="col" className="py-3 pr-4 font-normal label">
                        Module
                      </th>
                      <th scope="col" className="py-3 font-normal label">
                        My part (Mine / Shared / Teammate)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {contribution.rows.map((row, rowIdx) => (
                      <motion.tr
                        key={row.module}
                        initial={reduced ? false : { opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={VIEWPORT}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : {
                                duration: DURATION.base,
                                delay: rowIdx * STAGGER.rows,
                                ease: EASE,
                              }
                        }
                        className="border-b border-rule"
                      >
                        <th
                          scope="row"
                          className="py-3.5 pr-4 font-normal font-sans text-[1.0625rem] text-ink"
                        >
                          {row.module}
                        </th>
                        <td className="py-3.5 font-sans text-ink">
                          <div className="flex flex-wrap items-center gap-3">
                            {isPending(row.myPart) ? (
                              <>
                                <span className="label text-mute">
                                  Mine / Shared / Teammate:
                                </span>
                                <PendingValue value={row.myPart} />
                              </>
                            ) : (
                              <span className="label text-ink">
                                {row.myPart}
                              </span>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            </section>

            {/* 5. Architecture */}
            <section id="architecture" className="scroll-mt-24 space-y-6">
              <div className="label">03 / ARCHITECTURE</div>
              <ArchitectureDiagram notes={architecture.notes} />
            </section>

            {/* 6. Roles and Access (sage panel) */}
            <section id="roles" className="scroll-mt-24">
              <span id="roles-and-access" className="block scroll-mt-24" />
              <Panel tint="sage" className="space-y-6">
                <div className="label text-ink">04 / ROLES AND ACCESS</div>
                <PermissionExplorer />
              </Panel>
            </section>

            {/* 7. Modules (alternating paper & sand, asymmetric big Figures) */}
            <section id="modules" className="scroll-mt-24 space-y-8">
              <div className="label">05 / MODULES &amp; WORKFLOWS</div>

              <div className="space-y-6">
                {workflows.map((item, idx) => {
                  const figureFirst = idx % 2 === 1;
                  const isSand = idx % 2 === 1;
                  return (
                    <Panel
                      key={item.id}
                      tint={isSand ? 'sand' : 'paper'}
                      className="p-6 md:p-8"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
                        <div
                          className={`md:col-span-5 space-y-2 ${
                            figureFirst ? 'md:order-2' : 'md:order-1'
                          }`}
                        >
                          <SplitLines
                            as="h2"
                            text={item.title}
                            className="m-0 font-display font-bold text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.08] tracking-[-0.02em] text-ink"
                          />
                          <p className="m-0 font-sans text-ink">
                            {item.description}
                          </p>
                        </div>

                        <div
                          className={`md:col-span-7 ${
                            figureFirst ? 'md:order-1' : 'md:order-2'
                          }`}
                        >
                          <ImageFrame>
                            <Figure
                              number={item.figureNumber}
                              projectName={item.title}
                              src={item.src}
                              caption={item.caption}
                              alt={item.alt}
                              sample={Boolean(item.sample)}
                            />
                          </ImageFrame>
                        </div>
                      </div>
                    </Panel>
                  );
                })}
              </div>
            </section>

            {/* 8a. Database */}
            <section id="database" className="scroll-mt-24 space-y-6">
              <div className="label">06 / DATABASE</div>
              <ErDiagram
                schema={database.schema}
                pendingCaption={database.pendingCaption}
                caption={database.caption}
              />
              <div className="pt-2 space-y-2">
                <div className="label">Schema design choices</div>
                <p className="m-0 font-sans text-ink">
                  <PendingValue value={database.designNotes} />
                </p>
              </div>
            </section>

            {/* 8b. Challenges */}
            {challenges.length > 0 && (
              <section id="challenges" className="scroll-mt-24 space-y-6">
                <div className="label">07 / CHALLENGES AND SOLUTIONS</div>
                <div className="divide-y divide-rule border-t border-b border-rule">
                  {challenges.map((entry, idx) => (
                    <motion.div
                      key={entry.id}
                      initial={reduced ? false : { opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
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
                      className="py-6 space-y-4"
                    >
                      <div className="label">Entry 0{idx + 1}</div>
                      <dl className="m-0 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-3 label">Problem</dt>
                          <dd className="sm:col-span-9 m-0">
                            <PendingValue value={entry.problem} />
                          </dd>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-3 label">What I tried</dt>
                          <dd className="sm:col-span-9 m-0">
                            <PendingValue value={entry.tried} />
                          </dd>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-3 label">What worked</dt>
                          <dd className="sm:col-span-9 m-0">
                            <PendingValue value={entry.worked} />
                          </dd>
                        </div>
                      </dl>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* 8c. What I'd Change */}
            <section id="changes" className="scroll-mt-24 space-y-4">
              <div className="label">08 / WHAT I&apos;D CHANGE</div>
              <p className="m-0 font-sans text-ink">
                <PendingValue value={whatIdChange} />
              </p>
            </section>
          </div>
        </div>

        {/* 9. End: Saffron Next Case Panel */}
        <div className="mt-16 md:mt-24 space-y-6">
          <Link
            to={nextCase.to}
            className="group block no-underline text-ink hover:text-ink rounded-[6px] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
          >
            <Panel tint="saffron" className="p-8 md:p-12">
              <div className="label text-ink">NEXT CASE</div>
              <div className="mt-3 font-display font-extrabold text-[clamp(2rem,5vw,4rem)] leading-[0.96] tracking-[-0.03em] text-ink group-hover:underline group-hover:decoration-ink group-hover:decoration-2 group-hover:underline-offset-4">
                {nextCase.label}
              </div>
            </Panel>
          </Link>

          <div>
            <Link
              to="/#work"
              className="min-h-[48px] inline-flex items-center font-sans text-[1rem] text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
            >
              Back to index
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
