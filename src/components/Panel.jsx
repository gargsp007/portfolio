const TINT_CLASSES = {
  paper: 'bg-paper text-ink border border-rule',
  sand: 'bg-sand text-ink',
  coral: 'bg-coral text-ink',
  saffron: 'bg-saffron text-ink',
  sage: 'bg-sage text-ink',
};

/**
 * Flat color block with 6px radius and generous padding.
 * Text on color blocks is always ink (#1A1916).
 */
export function Panel({
  tint = 'sand',
  as: Tag = 'div',
  children,
  className = '',
}) {
  const tintClass = TINT_CLASSES[tint] || TINT_CLASSES.sand;

  return (
    <Tag
      className={`rounded-[6px] p-6 md:p-10 text-left ${tintClass} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
