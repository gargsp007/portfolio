import { isPending } from '../data/sampleContent';

/**
 * Label status indicator with a small square marker (never a pill).
 * Set onColorBlock=true on coral/saffron/sage panels so text and marker stay 100% ink.
 */
export function Status({
  label,
  active = true,
  onColorBlock = false,
  className = '',
}) {
  const pending = isPending(label);

  const markerClass = onColorBlock
    ? pending
      ? 'border border-ink bg-transparent'
      : 'bg-ink'
    : pending
      ? 'border border-coral bg-transparent'
      : active
        ? 'bg-coral'
        : 'bg-mute';

  return (
    <span
      className={`inline-flex items-center gap-2.5 label ${
        onColorBlock ? 'text-ink' : 'text-mute'
      } ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`inline-block w-[7px] h-[7px] shrink-0 ${markerClass}`}
      />
      <span
        className={
          pending
            ? `text-ink underline ${
                onColorBlock ? 'decoration-ink' : 'decoration-coral'
              } decoration-[1.5px] underline-offset-4`
            : ''
        }
      >
        {label}
      </span>
    </span>
  );
}
