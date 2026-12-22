import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, DrawRule, Reveal, SplitLines } from '../components';
import { contact } from '../data/sampleContent';
import { STAGGER } from '../lib/motion';

/**
 * 05 Contact — Full-bleed coral section with hard edges and 100% ink text.
 * Headline uses SplitLines (words mode); email, copy button and rows stagger; rules draw.
 */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contact.email);
      } else {
        const input = document.createElement('input');
        input.value = contact.email;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="w-full bg-coral text-ink pt-[clamp(72px,10vw,140px)] pb-[clamp(60px,8vw,116px)]"
    >
      <div className="editorial-container text-left">
        <div className="label text-ink">05 / CONTACT</div>

        <div className="mt-4">
          <SplitLines
            as="h2"
            mode="words"
            text={contact.heading}
            className="m-0 font-display font-extrabold text-[clamp(2.5rem,8vw,6.75rem)] leading-[0.94] tracking-[-0.03em] text-ink max-w-[14ch]"
          />
          <Reveal delay={0.12}>
            <p className="mt-6 mb-0 font-sans text-[clamp(1.125rem,1.05rem+0.35vw,1.375rem)] leading-[1.45] text-ink max-w-[54ch]">
              {contact.body}
            </p>
          </Reveal>
        </div>

        {/* Email + Copy button (staggered row 0) */}
        <Reveal delay={0} className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${contact.email}`}
            className="min-h-[48px] inline-flex items-center font-display font-bold text-[clamp(1.25rem,3.4vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-ink text-wipe-link break-all sm:break-normal focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
          >
            {contact.email}
          </a>

          <Button variant="filled" onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy'}
          </Button>

          <span className="sr-only" aria-live="polite">
            {copied ? 'Email address copied to clipboard.' : ''}
          </span>
        </Reveal>

        {/* Ruled destination rows: DrawRule + staggered rows */}
        <div className="mt-10">
          <DrawRule className="border-ink/40" />

          <Reveal delay={STAGGER.rows}>
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] py-4 flex flex-wrap items-baseline justify-between gap-2 text-ink no-underline hover:underline hover:decoration-ink hover:decoration-2 hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
            >
              <span className="font-display font-bold text-[24px] leading-none text-ink">
                LinkedIn
              </span>
              <span className="font-sans text-[18px] text-ink">
                linkedin.com/in/sparshgarg-tech
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </Reveal>
          <DrawRule delay={STAGGER.rows} className="border-ink/40" />

          <Reveal delay={STAGGER.rows * 2}>
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] py-4 flex flex-wrap items-baseline justify-between gap-2 text-ink no-underline hover:underline hover:decoration-ink hover:decoration-2 hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
            >
              <span className="font-display font-bold text-[24px] leading-none text-ink">
                GitHub
              </span>
              <span className="font-sans text-[18px] text-ink">
                github.com/Sparsh-Garg07
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </Reveal>
          <DrawRule delay={STAGGER.rows * 2} className="border-ink/40" />

          {Boolean(contact.resumeUrl) && (
            <>
              <Reveal delay={STAGGER.rows * 3}>
                <Link
                  to="/resume"
                  className="min-h-[56px] py-4 flex flex-wrap items-baseline justify-between gap-2 text-ink no-underline hover:underline hover:decoration-ink hover:decoration-2 hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                >
                  <span className="font-display font-bold text-[24px] leading-none text-ink">
                    Resume
                  </span>
                  <span className="font-sans text-[18px] text-ink">
                    View and download the PDF
                  </span>
                </Link>
              </Reveal>
              <DrawRule delay={STAGGER.rows * 3} className="border-ink/40" />
            </>
          )}
        </div>

        <div className="mt-8">
          <Link
            to="/contact"
            className="min-h-[48px] inline-flex items-center font-sans text-[17px] text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
          >
            <span className="underline decoration-ink decoration-1 underline-offset-4">
              More ways to reach me
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
