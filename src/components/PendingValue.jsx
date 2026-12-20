import { isPending } from '../data/sampleContent';

/**
 * Renders an editorial value, highlighting unconfirmed "[PENDING]" tokens
 * in the label style with a 1.5px coral underline so nothing unconfirmed reads as fact.
 */
export function PendingValue({ value, fallback = '[PENDING]', className = '' }) {
  const resolved = value ?? fallback;

  if (isPending(resolved)) {
    return (
      <span
        className={`label text-ink underline decoration-coral decoration-[1.5px] underline-offset-4 ${className}`.trim()}
      >
        [PENDING]
      </span>
    );
  }

  return <span className={className}>{resolved}</span>;
}
