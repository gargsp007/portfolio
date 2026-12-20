import { Link } from 'react-router-dom';
import { Section } from '../components';

/**
 * 404 Not Found page — light, left-aligned, minimal.
 */
export function NotFound() {
  return (
    <Section variant="paper" rail="404">
      <div className="space-y-6">
        <h1 className="m-0 font-display font-light text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.06] tracking-[-0.02em] text-ink">
          This page doesn&apos;t exist.
        </h1>
        <div>
          <Link
            to="/"
            className="min-h-[48px] inline-flex items-center font-sans text-[1rem] text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
          >
            Back to index
          </Link>
        </div>
      </div>
    </Section>
  );
}
