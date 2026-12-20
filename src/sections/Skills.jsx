import { motion } from 'motion/react';
import { DrawRule, PendingValue, Section, SplitLines } from '../components';
import { skills } from '../data/sampleContent';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

function SkillList({ items }) {
  return (
    <span>
      {items.map((item, idx) => {
        const separator = idx < items.length - 1 ? ', ' : '';
        if (typeof item === 'string') {
          return (
            <span key={item}>
              {item}
              {separator}
            </span>
          );
        }
        return (
          <span key={item.name}>
            {item.name} <PendingValue value={item.status} />
            {separator}
          </span>
        );
      })}
    </span>
  );
}

/**
 * 03 Skills — Four full-width ruled rows on paper; 3/6/3 grid; hover fills sage (200ms).
 */
export function Skills() {
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  return (
    <Section id="skills" variant="paper" rail="03 / SKILLS">
      <div className="space-y-8 md:space-y-10">
        <SplitLines
          as="h2"
          text="Skills"
          className="m-0 font-display font-extrabold text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-ink"
        />

        <div>
          {/* Desktop column headers (3 / 6 / 3) */}
          <div className="hidden lg:grid lg:grid-cols-12 lg:gap-x-8 pb-3 border-b border-rule">
            <div className="lg:col-span-3 label text-[12px]">
              <span className="sr-only">Category</span>
            </div>
            <div className="lg:col-span-6 label text-[12px] text-mute">
              REGULARLY USED
            </div>
            <div className="lg:col-span-3 label text-[12px] text-mute">
              HAVE ALSO USED
            </div>
          </div>

          {skills.rows.map((row, idx) => (
            <div key={row.category}>
              {idx > 0 && <DrawRule delay={idx * STAGGER.rows} />}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-2 lg:gap-x-8 items-baseline min-h-[88px] px-4 -mx-4 py-5 md:py-6 rounded-[6px] transition-colors duration-200 hover:bg-sage">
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
                  className="lg:col-span-3 font-display font-bold text-[1.5rem] md:text-[1.75rem] leading-[1.1] tracking-[-0.02em] text-ink"
                >
                  {row.category}
                </motion.div>

                <motion.div
                  initial={reduced ? false : { opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={VIEWPORT}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: DURATION.base,
                          delay: idx * STAGGER.rows + 0.06,
                          ease: EASE,
                        }
                  }
                  className="lg:col-span-6 font-sans text-[1.125rem] md:text-[1.25rem] leading-[1.45] text-ink"
                >
                  <span className="lg:hidden label text-[12px] mr-2">
                    REGULARLY USED:
                  </span>
                  <SkillList items={row.regularlyUsed} />
                </motion.div>

                <motion.div
                  initial={reduced ? false : { opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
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
                  className="lg:col-span-3 font-sans text-[15px] leading-[1.5] text-mute"
                >
                  <span className="lg:hidden label text-[12px] mr-2">
                    HAVE ALSO USED:
                  </span>
                  <SkillList items={row.haveAlsoUsed} />
                </motion.div>
              </div>
            </div>
          ))}

          <DrawRule delay={skills.rows.length * STAGGER.rows} />
        </div>
      </div>
    </Section>
  );
}
