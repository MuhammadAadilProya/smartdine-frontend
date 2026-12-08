import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Kitchen Open / Peak Busy / Closed.
 *
 * Only two of these three reach the database today. Your restaurant
 * schema has `isOpen`, a boolean, so "open" and "closed" persist and
 * "busy" currently falls back to open.
 *
 * To make Busy real, add one field to the restaurant model:
 *
 *   serviceState: {
 *     type: String,
 *     enum: ['open', 'busy', 'closed'],
 *     default: 'open',
 *   }
 *
 * …and keep `isOpen` in step inside a pre-save hook, so the customer
 * menu keeps working unchanged:
 *
 *   this.isOpen = this.serviceState !== 'closed';
 *
 * Busy is worth having: it lets the counter warn customers that the
 * wait is long without shutting ordering off.
 */
const STATES = [
  {
    key: 'open',
    label: 'Kitchen Open',
    short: 'Open',
    dot: 'var(--ad-leaf)',
    chip: 'ad-chip-leaf',
    note: 'Taking orders as normal',
  },
  {
    key: 'busy',
    label: 'Peak Busy',
    short: 'Busy',
    dot: 'var(--ad-gold)',
    chip: 'ad-chip-gold',
    note: 'Still taking orders, longer wait shown to customers',
  },
  {
    key: 'closed',
    label: 'Closed',
    short: 'Closed',
    dot: 'var(--ad-berry)',
    chip: 'ad-chip-berry',
    note: 'Menu is readable, ordering is off',
  },
];

export default function ServiceStatusSwitch({ value = 'open', onChange, saving = false }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const current = STATES.find((s) => s.key === value) ?? STATES[0];

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const pick = (key) => {
    setOpen(false);
    if (key !== value) onChange?.(key);
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={saving}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="ad-btn"
      >
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full"
          style={{ background: current.dot }}
        />
        <span>{saving ? 'Saving…' : current.label}</span>
        <ChevronDown size={15} strokeWidth={2.4} style={{ color: 'var(--ad-faint)' }} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="ad-panel ad-enter absolute right-0 z-50 mt-2 w-[270px] overflow-hidden p-1.5"
          style={{ boxShadow: '0 18px 44px rgba(0,0,0,.45)' }}
        >
          {STATES.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                role="option"
                aria-selected={s.key === value}
                onClick={() => pick(s.key)}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--ad-panel-2)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-2 shrink-0 rounded-full"
                  style={{ background: s.dot }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-bold">{s.label}</span>
                  <span className="block text-[11.5px]" style={{ color: 'var(--ad-faint)' }}>
                    {s.note}
                  </span>
                </span>
                {s.key === value && (
                  <Check size={16} strokeWidth={2.6} style={{ color: 'var(--ad-gold)' }} />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { STATES as SERVICE_STATES };
