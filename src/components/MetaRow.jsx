import { PendingValue } from './PendingValue';

/**
 * Editorial key/value metadata row separated by a 1px hairline rule.
 */
export function MetaRow({ label, value, className = '' }) {
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-12 gap-y-1 sm:gap-x-6 py-3 border-b border-rule text-left ${className}`.trim()}
    >
      <dt className="sm:col-span-4 label">{label}</dt>
      <dd className="sm:col-span-8 m-0 text-ink">
        {typeof value === 'string' || value == null ? (
          <PendingValue value={value} />
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
