/**
 * One panel in the settings portal.
 *
 * `status` marks a card whose fields have nowhere to save yet. Showing
 * that plainly is better than a card that looks finished and quietly
 * loses what you type — and in a viva it reads as a roadmap rather than
 * a bug.
 */
export default function SectionCard({
  id,
  icon: Icon,
  title,
  description,
  status,
  actions,
  children,
  crown = false,
}) {
  const planned = status === 'planned';

  return (
    <section
      id={id}
      className={`ad-panel ${crown ? 'ad-crown' : ''} scroll-mt-24 px-6 py-5`}
      style={planned ? { opacity: 0.92 } : undefined}
      aria-labelledby={id ? `${id}-title` : undefined}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          {Icon && (
            <span
              className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl"
              style={{
                background: 'color-mix(in oklab, var(--ad-gold) 15%, transparent)',
                color: 'var(--ad-gold)',
              }}
              aria-hidden="true"
            >
              <Icon size={17} strokeWidth={2.2} />
            </span>
          )}
          <div className="min-w-0">
            <h2 id={id ? `${id}-title` : undefined} className="ad-h2 flex items-center gap-2">
              {title}
              {planned && <span className="ad-chip ad-chip-mute">Not wired yet</span>}
            </h2>
            {description && (
              <p className="mt-1 text-[12.5px]" style={{ color: 'var(--ad-faint)' }}>
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
      </div>

      {children}
    </section>
  );
}
