import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { permissions } from '../data/permissions';
import { isPending } from '../data/sampleContent';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

function PendingTag({ text }) {
  return (
    <span className="label text-ink underline decoration-coral decoration-[1.5px] underline-offset-4">
      {text}
    </span>
  );
}

function PermissionSquare({ allowed }) {
  return (
    <span className="inline-flex items-center">
      <span
        aria-hidden="true"
        className={`inline-block w-4 h-4 ${
          allowed
            ? 'bg-ink'
            : 'border-[1.5px] border-ink bg-transparent'
        }`}
      />
      <span className="sr-only">{allowed ? 'Allowed' : 'Not allowed'}</span>
    </span>
  );
}

/**
 * v2 6-role RBAC permission explorer inside a sage Panel.
 * Giant Bricolage 700 role tabs on desktop; role selector + vertical list on mobile.
 * Matrix uses solid ink squares (allowed) and hollow outlined squares (not allowed).
 */
export function PermissionExplorer() {
  const {
    roles,
    actions,
    matrix,
    verified,
    isSample,
    placeholderNotice,
    sampleNotice,
    enforcementCaption,
  } = permissions;

  const [selectedRole, setSelectedRole] = useState(roles[0]);
  const tabRefs = useRef([]);

  const rows = matrix[selectedRole] || [];
  const selectedIndex = roles.indexOf(selectedRole);

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % roles.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + roles.length) % roles.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = roles.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setSelectedRole(roles[nextIndex]);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="space-y-8">
      {!verified ? (
        <div
          role="note"
          className="rounded-[6px] border border-ink/25 bg-paper px-4 py-3 label text-ink"
        >
          {placeholderNotice}
        </div>
      ) : isSample ? (
        <p className="m-0 label text-ink">{sampleNotice}</p>
      ) : null}

      {/* Mobile role selector (< md) */}
      <div className="md:hidden space-y-2">
        <label htmlFor="role-select" className="block label text-ink">
          Select role
        </label>
        <select
          id="role-select"
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="w-full min-h-[48px] px-3 bg-paper border border-ink font-sans text-[1rem] text-ink rounded-[6px]"
        >
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop giant Bricolage 700 role tabs (md+) */}
      <div
        role="tablist"
        aria-label="Hospital system roles"
        className="hidden md:flex flex-wrap items-baseline gap-x-7 gap-y-3 border-b border-ink/20 pb-1"
      >
        {roles.map((role, index) => {
          const isActive = role === selectedRole;
          return (
            <button
              key={role}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`tab-${index}`}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls="permission-matrix-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSelectedRole(role)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`min-h-[48px] py-2 bg-transparent border-0 border-b-2 -mb-[5px] font-display font-bold text-[1.25rem] lg:text-[1.5rem] leading-tight tracking-[-0.02em] cursor-pointer transition-colors duration-200 ${
                isActive
                  ? 'border-ink text-ink'
                  : 'border-transparent text-mute hover:text-ink'
              }`}
            >
              {role}
            </button>
          );
        })}
      </div>

      {/* Matrix Panel */}
      <div
        id="permission-matrix-panel"
        role="tabpanel"
        aria-labelledby={`tab-${selectedIndex}`}
      >
        {/* Desktop table (md+) */}
        <table className="hidden md:table w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-ink/20">
              <th scope="col" className="py-3 pr-6 font-normal label text-ink">
                Module
              </th>
              {actions.map((action) => (
                <th
                  key={action}
                  scope="col"
                  className="py-3 px-3 font-normal label text-ink w-24"
                >
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <motion.tr
                key={`${selectedRole}-${row.module}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.04,
                  ease: EDITORIAL_EASE,
                }}
                className="border-b border-ink/15"
              >
                <th
                  scope="row"
                  className="py-3.5 pr-6 font-normal font-sans text-[1rem] text-ink"
                >
                  {row.module}
                </th>
                {actions.map((action) => (
                  <td key={action} className="py-3.5 px-3 align-middle">
                    <PermissionSquare allowed={Boolean(row[action])} />
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Mobile vertical list (< md) */}
        <div className="md:hidden border-t border-ink/20">
          {rows.map((row, idx) => (
            <motion.div
              key={`${selectedRole}-mobile-${row.module}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.04,
                ease: EDITORIAL_EASE,
              }}
              className="py-4 border-b border-ink/15 space-y-2.5"
            >
              <div className="font-sans font-medium text-ink">{row.module}</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {actions.map((action) => (
                  <div
                    key={action}
                    className="flex items-center justify-between label text-ink"
                  >
                    <span>{action}</span>
                    <PermissionSquare allowed={Boolean(row[action])} />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-ink/15">
        <p className="m-0 label text-ink">
          Enforcement:{' '}
          {isPending(enforcementCaption) ? (
            <PendingTag text={enforcementCaption} />
          ) : (
            <span>{enforcementCaption}</span>
          )}
        </p>
        <div className="flex items-center gap-5 label text-ink">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-3 h-3 bg-ink" aria-hidden="true" />
            Allowed
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 border-[1.5px] border-ink"
              aria-hidden="true"
            />
            Not allowed
          </span>
        </div>
      </div>
    </div>
  );
}
