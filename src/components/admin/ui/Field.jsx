import { useId } from 'react';

/**
 * Form primitives for the admin portal.
 *
 * Every control gets a real <label> tied to a real input, even where the
 * design shows no visible label — screen readers and click-to-focus both
 * depend on it, and it costs nothing.
 */

export function Field({ label, hint, error, children, className = '' }) {
  const id = useId();
  const described = hint || error ? `${id}-note` : undefined;

  return (
    <div className={className}>
      {label && (
        <label className="ad-label" htmlFor={id}>
          {label}
        </label>
      )}
      {typeof children === 'function'
        ? children({ id, 'aria-describedby': described })
        : children}
      {(hint || error) && (
        <p
          id={described}
          className="ad-hint"
          style={error ? { color: 'var(--ad-berry)' } : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, className, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(a11y) => <input className="ad-input" {...a11y} {...rest} />}
    </Field>
  );
}

export function TextArea({ label, hint, error, className, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(a11y) => <textarea className="ad-textarea" {...a11y} {...rest} />}
    </Field>
  );
}

export function SelectField({ label, hint, error, className, children, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(a11y) => (
        <select className="ad-select" {...a11y} {...rest}>
          {children}
        </select>
      )}
    </Field>
  );
}

/**
 * On/off switch.
 *
 * A real <button> with aria-pressed, not a styled div — so Tab reaches it
 * and Space works.
 */
export function Toggle({ checked, onChange, label, hint, disabled = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[13.5px] font-bold">{label}</span>
        {hint && (
          <span className="mt-0.5 block text-[11.5px]" style={{ color: 'var(--ad-faint)' }}>
            {hint}
          </span>
        )}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className="relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors disabled:opacity-50"
        style={{
          background: checked ? 'var(--ad-leaf)' : 'var(--ad-line)',
        }}
      >
        <span
          aria-hidden="true"
          className="absolute top-[3px] size-5 rounded-full bg-white transition-[left] duration-150"
          style={{ left: checked ? '23px' : '3px' }}
        />
      </button>
    </div>
  );
}
