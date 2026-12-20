const VARIANT_CLASSES = {
  paper: 'bg-paper',
  sand: 'bg-sand',
  band: 'bg-sand', // Backwards-compatible alias for sand
};

/**
 * v2 12-column editorial section layout (max-width 1280px, left-aligned).
 * Consistent vertical padding clamp(72px, 10vw, 140px).
 * Mono rail label (e.g. "01 / WORK") sits above the heading, not in a far-left column.
 */
export function Section({
  id,
  as: Tag = 'section',
  variant = 'paper',
  rail,
  children,
  className = '',
  innerClassName = '',
}) {
  const bgClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.paper;

  return (
    <Tag id={id} className={`w-full ${bgClass} ${className}`.trim()}>
      <div
        className={`editorial-container py-[clamp(72px,10vw,140px)] ${innerClassName}`.trim()}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 text-left">
          {rail && <div className="md:col-span-12 label">{rail}</div>}
          <div className="md:col-span-12 min-w-0">{children}</div>
        </div>
      </div>
    </Tag>
  );
}
