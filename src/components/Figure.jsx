import { isPending } from '../data/sampleContent';

/**
 * Figure frame with 6px radius and 1px rule border.
 * Renders no visible figcaption; keeps alt text and aria-label.
 * When src is absent or "[PENDING]", displays a designed flat darker-tint
 * panel with the project name in large display type at low contrast.
 */
export function Figure({
  number = '01',
  caption,
  projectName,
  src,
  alt,
  sample: _sample = false,
  width = 1280,
  height = 960,
  loading = 'lazy',
  aspectClass = 'aspect-[16/10]',
  zoomOnGroupHover = false,
  className = '',
}) {
  const hasImage = Boolean(src) && !isPending(src);
  const displayTitle = projectName || alt || caption || `Figure ${number}`;
  const labelText = alt || caption || displayTitle;
  const zoomClass = zoomOnGroupHover
    ? 'transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]'
    : '';

  return (
    <figure
      aria-label={labelText}
      className={`m-0 text-left ${className}`.trim()}
    >
      <div className="rounded-[6px] overflow-hidden border border-rule bg-sand">
        {hasImage ? (
          <img
            src={src}
            alt={alt || caption || displayTitle}
            width={width}
            height={height}
            loading={loading}
            decoding="async"
            className={`block w-full ${aspectClass} object-cover ${zoomClass}`.trim()}
          />
        ) : (
          <div
            className={`relative w-full ${aspectClass} bg-sand flex flex-col justify-start p-5 md:p-8 overflow-hidden ${zoomClass}`.trim()}
          >
            <div
              aria-hidden="true"
              className="font-display font-extrabold text-[clamp(2rem,5vw,4rem)] leading-[0.94] tracking-[-0.03em] text-ink/12 select-none"
            >
              {displayTitle}
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}
