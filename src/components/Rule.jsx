/**
 * 1px hairline divider using the rule token (#DAD5C7).
 */
export function Rule({ className = '' }) {
  return (
    <hr
      className={`my-0 border-0 border-t border-rule w-full ${className}`.trim()}
    />
  );
}
