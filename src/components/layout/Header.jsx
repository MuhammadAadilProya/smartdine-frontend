import { Menu, Search, X, MapPin, Store } from 'lucide-react';

/**
 * Poori chaurai ka header — sidebar ke upar.
 *
 * Teen hisse: baayein brand, beech mein search, daayein chips.
 * Dono kinaron wale hisson pe flex-1 hai aur search ki chaurai tay hai —
 * isi liye search theek beech mein baithta hai, chahe naam lamba ho ya
 * Table chip ho ya na ho.
 *
 * Cart jaan boojh kar yahan nahi — woh sidebar mein hai (phone pe neeche
 * wali patti).
 */
function SearchBox({ query, onQuery }) {
  return (
    <div className="relative">
      <Search
        size={17}
        strokeWidth={2.4}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="What are you craving?"
        aria-label="Search the menu"
        className="h-11 w-full rounded-2xl bg-ground pl-11 pr-10 text-sm font-medium outline-none placeholder:text-ink-faint"
      />
      {query && (
        <button
          onClick={() => onQuery('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-dim hover:bg-raised-2"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

export default function Header({ restaurant, query, onQuery, onOpenNav, activeTable = null }) {
  const closed = !restaurant.isOpen;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-raised/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1920px] items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 2xl:px-10">
        {/* ── Baayein ──────────────────────────── */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* Phone pe nav drawer kholta hai; desktop pe sidebar khuli hai */}
          <button
            onClick={onOpenNav}
            aria-label="Open menu"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ground text-flame transition-colors hover:bg-raised-2 lg:hidden"
          >
            <Menu size={19} strokeWidth={2.6} />
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            {restaurant.logo ? (
              <img
                src={restaurant.logo}
                alt=""
                className="size-9 shrink-0 rounded-xl object-cover sm:size-10"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white sm:size-10"
                style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
              >
                <Store size={18} strokeWidth={2.4} />
              </span>
            )}

            <span className="min-w-0">
              <span className="block truncate font-display text-base font-extrabold leading-tight sm:text-lg">
                {restaurant.name}
              </span>
              {restaurant.address && (
                <span className="hidden truncate text-[11px] text-ink-faint sm:block">
                  {restaurant.address}
                </span>
              )}
            </span>
          </div>

          <span
            className={`hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold sm:inline-flex ${
              closed ? 'bg-raised-2 text-flame' : 'bg-leaf/12 text-leaf'
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${closed ? 'bg-flame' : 'bg-leaf'}`}
            />
            {closed ? 'Closed' : 'Open'}
          </span>
        </div>

        {/* ── Beech — search ───────────────────── */}
        <div className="hidden w-full max-w-xl shrink-0 md:block">
          <SearchBox query={query} onQuery={onQuery} />
        </div>

        {/* ── Daayein ──────────────────────────── */}
        <div className="flex flex-1 items-center justify-end gap-3">
          {activeTable && (
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-ground px-3 py-1.5 text-[11px] font-extrabold text-ink-dim md:inline-flex">
              <MapPin size={13} strokeWidth={2.6} className="text-flame" />
              Table {activeTable}
            </span>
          )}
        </div>
      </div>

      {/* Phone pe search apni poori line leti hai */}
      <div className="px-4 pb-3 md:hidden">
        <SearchBox query={query} onQuery={onQuery} />
      </div>
    </header>
  );
}
