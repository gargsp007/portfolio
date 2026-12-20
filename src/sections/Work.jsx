import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  Button,
  Figure,
  ImageFrame,
  Panel,
  PendingValue,
  Reveal,
  Section,
  SplitLines,
  Status,
} from '../components';
import { isPending, plannedWork, projects } from '../data/sampleContent';
import { useMotionLevel } from '../lib/motion';

const PANEL_TINTS = {
  mediflow: 'coral',
  'no-onion-no-garlic': 'saffron',
};

function StickyWorkPanel({
  project,
  idx,
  panelRef,
  nextPanelRef,
  motionLevel,
}) {
  const tint = PANEL_TINTS[project.id] || 'sand';
  const imageLeftOnDesktop = idx % 2 === 1;
  const stackPending = isPending(project.stack);
  const statusPending = isPending(project.status);
  const bothPending = stackPending && statusPending;
  const showFigureCaption =
    project.id === 'no-onion-no-garlic' || Boolean(project.sample);

  const { scrollYProgress } = useScroll({
    target: nextPanelRef || panelRef,
    offset: ['start end', 'start 0.3'],
  });

  const targetScale =
    !nextPanelRef || motionLevel === 'none'
      ? 1
      : motionLevel === 'lite'
        ? 0.98
        : 0.96;
  const targetY = !nextPanelRef || motionLevel !== 'full' ? 0 : -12;

  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);
  const y = useTransform(scrollYProgress, [0, 1], [0, targetY]);

  return (
    <div
      ref={panelRef}
      className="lg:sticky lg:top-24 motion-reduce:static"
      style={{ zIndex: idx + 1 }}
    >
      <motion.div
        style={{
          scale,
          y,
          transformOrigin: 'top center',
        }}
      >
        <Link
          to={project.slug}
          className="group block w-full no-underline text-ink hover:text-ink rounded-[6px] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
        >
          <Panel
            tint={tint}
            className="p-5 sm:p-6 md:p-10 lg:p-10 lg:max-h-[calc(100vh-120px)] overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              <Reveal
                className={`order-2 lg:col-span-5 min-w-0 ${
                  imageLeftOnDesktop ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <div className="label text-ink">{project.index}</div>

                <h3 className="mt-6 mb-0 font-display font-extrabold text-[clamp(2.25rem,4.5vw,4rem)] leading-[0.95] tracking-[-0.03em] text-ink break-words">
                  {project.title}
                </h3>

                <p className="mt-4 mb-0 font-sans text-ink max-w-[46ch]">
                  {project.description}
                </p>

                {bothPending ? (
                  <div className="mt-5 label text-ink">
                    Stack &amp; status: <PendingValue value="[PENDING]" />
                  </div>
                ) : (
                  <>
                    <div className="mt-5 label text-ink">
                      {Array.isArray(project.stack) ? (
                        project.stack.join(', ')
                      ) : (
                        <PendingValue value={project.stack} />
                      )}
                    </div>

                    <div className="mt-3">
                      <Status
                        label={project.status}
                        active={!statusPending}
                        onColorBlock
                      />
                    </div>
                  </>
                )}

                <div className="mt-8">
                  <Button
                    as="span"
                    variant="outlined"
                    className="group-hover:bg-ink group-hover:text-paper group-hover:border-ink"
                  >
                    View case study
                  </Button>
                </div>
              </Reveal>

              <div
                className={`order-1 lg:col-span-7 min-w-0 ${
                  imageLeftOnDesktop ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <ImageFrame>
                  <Figure
                    number="01"
                    projectName={project.title}
                    src={project.screenshot}
                    caption={
                      showFigureCaption ? project.figureCaption : undefined
                    }
                    alt={project.figureCaption}
                    sample={Boolean(project.sample)}
                    aspectClass="aspect-[4/3]"
                    zoomOnGroupHover
                  />
                </ImageFrame>
              </div>
            </div>
          </Panel>
        </Link>
      </motion.div>
    </div>
  );
}

/**
 * 01 Work — Sticky-stacking color-block Panels with 4:3 Figures.
 */
export function Work() {
  const motionLevel = useMotionLevel();
  const panelRefs = useRef([]);

  return (
    <Section id="work" variant="paper" rail="01 / WORK">
      <div className="space-y-8 md:space-y-12">
        <SplitLines
          as="h2"
          text="Selected work"
          className="m-0 font-display font-extrabold text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-ink"
        />

        <div className="space-y-6">
          {projects.map((project, idx) => {
            if (!panelRefs.current[idx]) {
              panelRefs.current[idx] = { current: null };
            }
            const nextRef =
              idx < projects.length - 1
                ? panelRefs.current[idx + 1] ||
                  (panelRefs.current[idx + 1] = { current: null })
                : null;

            return (
              <StickyWorkPanel
                key={project.id}
                project={project}
                idx={idx}
                panelRef={panelRefs.current[idx]}
                nextPanelRef={nextRef}
                motionLevel={motionLevel}
              />
            );
          })}
        </div>

        <div className="mt-8 pt-6 border-t border-rule flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 text-left">
          <span className="label text-ink shrink-0">PLANNED, NOT BUILT</span>
          <span className="font-sans text-[15px] text-ink">
            {plannedWork.join(' · ')}
          </span>
        </div>
      </div>
    </Section>
  );
}
