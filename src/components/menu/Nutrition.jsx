import { Flame } from 'lucide-react';

// Calories set hai ya nahi — 0 bhi valid hai (paani), isliye null/undefined check
const has = (v) => v !== null && v !== undefined && Number.isFinite(Number(v));

/**
 * Chhota kcal tag — menu card pe naam ke neeche.
 * Calories na ho to kuch render nahi hota.
 */
export function CaloriesTag({ calories, className = '' }) {
  if (!has(calories)) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-bold text-ink-faint tabular-nums ${className}`}
    >
      <Flame size={11} strokeWidth={2.8} className="text-flame/70" />
      {Number(calories)} kcal
    </span>
  );
}

/**
 * Poori nutrition strip — item detail sheet ke liye.
 * Jo values set nahi, unke pills nahi aate. Kuch bhi set na ho to pura block gayab.
 */
export function NutritionStrip({ calories, protein, carbs, fat }) {
  const macros = [
    { label: 'Protein', value: protein },
    { label: 'Carbs', value: carbs },
    { label: 'Fat', value: fat },
  ].filter((m) => has(m.value));

  if (!has(calories) && macros.length === 0) return null;

  return (
    <div className="mt-5 rounded-2xl bg-ground p-4">
      {has(calories) && (
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-raised-2"
          >
            <Flame size={17} strokeWidth={2.6} className="text-flame" />
          </span>
          <span className="font-display text-xl font-extrabold tabular-nums">
            {Number(calories)}
            <span className="ml-1 text-sm font-bold text-ink-dim">kcal</span>
          </span>
        </div>
      )}

      {macros.length > 0 && (
        <dl className={`flex gap-2 ${has(calories) ? 'mt-3.5' : ''}`}>
          {macros.map((m) => (
            <div key={m.label} className="flex-1 rounded-xl bg-raised px-3 py-2.5 text-center">
              <dd className="font-display text-base font-extrabold tabular-nums">
                {Number(m.value)}
                <span className="text-xs font-bold text-ink-dim">g</span>
              </dd>
              <dt className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-ink-faint">
                {m.label}
              </dt>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-3 text-[11px] leading-snug text-ink-faint">
        Approximate, for one serving. Ask our staff about allergens.
      </p>
    </div>
  );
}
