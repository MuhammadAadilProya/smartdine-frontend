/**
 * One figure at the top of the dashboard.
 *
 * `tone` only ever changes the footnote's colour, except for "accent",
 * which fills the whole card — use that on exactly one card, or the row
 * stops having a focal point.
 */
export default function StatCard({ label, value, note, tone = 'plain' }) {
  const accent = tone === 'accent';

  const noteColour =
    tone === 'warn' ? 'text-berry font-bold'
      : tone === 'good' ? 'text-leaf font-bold'
        : accent ? 'text-ink-dim'
          : 'text-ink-faint';

  return (
    <div
      className={`rounded-3xl px-5 py-4 ${
        accent ? 'border border-honey bg-raised-2' : 'pop-flat bg-raised'
      }`}
    >
      <p className={`text-xs font-bold ${accent ? 'text-flame' : 'text-ink-dim'}`}>{label}</p>
      <p
        className={`mt-2 font-display text-3xl font-extrabold leading-none ${
          accent ? 'text-flame' : ''
        }`}
      >
        {value}
      </p>
      {note && <p className={`mt-2 text-[11.5px] ${noteColour}`}>{note}</p>}
    </div>
  );
}
