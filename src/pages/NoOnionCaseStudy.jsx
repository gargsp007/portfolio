import { Link } from 'react-router-dom';
import {
  Figure,
  ImageFrame,
  MetaRow,
  Panel,
  PendingValue,
  Reveal,
  Section,
  SplitLines,
} from '../components';
import { noOnionCaseStudy } from '../data/sampleContent';

function PendingTag({ text }) {
  return (
    <span className="label text-ink underline decoration-coral decoration-[1.5px] underline-offset-4">
      {text}
    </span>
  );
}

/**
 * Case Study 02 — No Onion No Garlic (v2).
 */
export function NoOnionCaseStudy() {
  const {
    eyebrow,
    title,
    paragraph,
    meta,
    figures,
    features,
    contribution,
    prevCase,
  } = noOnionCaseStudy;

  const showLive = Boolean(meta.live) || import.meta.env.DEV;
  const showGithub = Boolean(meta.github) || import.meta.env.DEV;

  return (
    <article className="w-full bg-paper text-ink">
      {/* Opening saffron Panel */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 pt-4">
        <Panel tint="saffron" className="p-6 sm:p-8 md:p-12 space-y-8">
          <div className="label text-ink">{eyebrow}</div>

          <div className="space-y-5">
            <SplitLines
              as="h1"
              text={title}
              delay={0.35}
              immediate
              className="m-0 font-display font-extrabold text-[clamp(2.75rem,10vw,8.5rem)] leading-[0.92] tracking-[-0.03em] text-ink"
            />
            <Reveal delay={0.45}>
              <p className="m-0 font-sans text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.45] text-ink max-w-[54ch]">
                {paragraph}
              </p>
            </Reveal>
          </div>

          <dl className="m-0 border-t border-ink/25">
            <MetaRow
              label="Stack"
              className="border-ink/25"
              value={meta.stack}
            />
            <MetaRow
              label="Status"
              className="border-ink/25"
              value={meta.status}
            />
            {showLive && (
              <MetaRow
                label="Live site"
                className="border-ink/25"
                value={
                  meta.live ? (
                    <a
                      href={meta.live}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {meta.live}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    '[PENDING]'
                  )
                }
              />
            )}
            {showGithub && (
              <MetaRow
                label="GitHub"
                className="border-ink/25"
                value={
                  meta.github ? (
                    <a
                      href={meta.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {meta.github}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    '[PENDING]'
                  )
                }
              />
            )}
          </dl>
        </Panel>
      </div>

      {/* Asymmetric Figure layout: one wide, one narrow */}
      <Section variant="paper" rail="01 / SCREENSHOTS">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
          <div className="md:col-span-8">
            <ImageFrame>
              <Figure
                number={figures[0].number}
                projectName={title}
                src={figures[0].src}
                caption={figures[0].caption}
                alt={figures[0].alt}
                sample={Boolean(figures[0].sample)}
                loading="eager"
              />
            </ImageFrame>
          </div>
          <div className="md:col-span-4">
            <ImageFrame delay={0.08}>
              <Figure
                number={figures[1].number}
                projectName={title}
                src={figures[1].src}
                caption={figures[1].caption}
                alt={figures[1].alt}
                sample={Boolean(figures[1].sample)}
                loading="eager"
                aspectClass="aspect-[4/5]"
              />
            </ImageFrame>
          </div>
        </div>
      </Section>

      {/* Features */}
      <Section variant="sand" rail="02 / FEATURES">
        {Array.isArray(features) ? (
          <ol className="m-0 p-0 list-none border-t border-rule divide-y divide-rule max-w-[62ch]">
            {features.map((feat, idx) => (
              <li
                key={feat}
                className="py-3.5 flex items-baseline gap-4 font-sans text-[1.0625rem] text-ink"
              >
                <span className="label text-mute shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="m-0 font-sans text-ink">
            <PendingTag text={features} />
          </p>
        )}
      </Section>

      {/* My contribution */}
      <Section variant="paper" rail="03 / MY CONTRIBUTION">
        <p className="m-0 font-sans text-ink">
          <PendingValue value={contribution} />
        </p>
      </Section>

      {/* Next / Previous coral Panel */}
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10 pb-16 md:pb-24 space-y-6">
        <Link
          to={prevCase.to}
          className="group block no-underline text-ink hover:text-ink rounded-[6px] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
        >
          <Panel tint="coral" className="p-8 md:p-12">
            <div className="label text-ink">PREVIOUS CASE</div>
            <div className="mt-3 font-display font-extrabold text-[clamp(2rem,5vw,4rem)] leading-[0.96] tracking-[-0.03em] text-ink group-hover:underline group-hover:decoration-ink group-hover:decoration-2 group-hover:underline-offset-4">
              {prevCase.label}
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
    </article>
  );
}
