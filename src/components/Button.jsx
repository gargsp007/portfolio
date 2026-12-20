import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  filled:
    'bg-ink text-paper border-[1.5px] border-ink hover:bg-coral hover:border-coral hover:text-ink',
  outlined:
    'bg-transparent text-ink border-[1.5px] border-ink hover:bg-ink hover:text-paper hover:border-ink',
};

/**
 * Editorial action button.
 * Filled ink (paper text) or outlined (1.5px ink border).
 * Filled hovers coral with ink text; outlined hovers ink with paper text.
 * Min height 48px, 6px radius.
 */
export function Button({
  variant = 'filled',
  arrow: _arrow = false,
  as: Component = 'button',
  to,
  href,
  type = 'button',
  children,
  className = '',
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.filled;
  const baseClass = `min-h-[48px] px-6 py-3 inline-flex items-center justify-center gap-2.5 rounded-[6px] font-sans font-medium text-[1rem] leading-none no-underline cursor-pointer transition-colors duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${variantClass} ${className}`.trim();

  const content = <span>{children}</span>;

  if (to) {
    return (
      <Link to={to} className={baseClass} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={baseClass} {...props}>
        {content}
      </a>
    );
  }

  if (Component !== 'button') {
    return (
      <Component className={baseClass} {...props}>
        {content}
      </Component>
    );
  }

  return (
    <button type={type} className={baseClass} {...props}>
      {content}
    </button>
  );
}
