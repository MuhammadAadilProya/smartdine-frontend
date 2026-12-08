import { LayoutGrid, Timer, X, UtensilsCrossed, Phone, MapPin } from 'lucide-react';
import CartSummary from '../menu/CartSummary';

/**
 * Desktop pe chipki hui, phone pe drawer.
 *
 * Logo yahan nahi — woh header mein hai.
 *
 * Cart nav ke theek neeche hai, sabse neeche chipka hua nahi. Lambi
 * sidebar mein neeche chipkane se beech mein bara khala reh jata tha,
 * aur cart nav se door chala jata tha.
 */
function NavItem({ icon: Icon, label, count, active, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-bold transition-colors ${
        active ? 'bg-flame text-white' : 'text-ink-dim hover:bg-ground hover:text-ink'
      }`}
    >
      <Icon size={15} strokeWidth={2.5} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && (
        <span className={`text-[11px] tabular-nums ${active ? 'opacity-75' : 'text-ink-faint'}`}>
          {count}
        </span>
      )}
    </button>
  );
}

export default function SidebarNav({
  categories,
  counts,
  active,
  onSelect,
  onOpenCart,
  closed,
  trackedId,
  onTrack,
  restaurant = {},
  onClose, // sirf drawer mein
}) {
  const hasHours = restaurant.hoursDays || restaurant.hoursTime;

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      {onClose && (
        <div className="flex items-center justify-between lg:hidden">
          <span className="font-display text-lg font-extrabold">Menu</span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-ink-dim hover:bg-ground"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>
      )}

      <div>
        <p className="mb-2 px-1 text-[11px] font-extrabold tracking-wide text-ink-faint">BROWSE</p>
        <div className="flex flex-col gap-0.5">
          <NavItem
            icon={LayoutGrid}
            label="Everything"
            count={counts.all ?? 0}
            active={active === 'all'}
            onClick={() => onSelect('all')}
          />
          {categories.map((c) => (
            <NavItem
              key={c._id}
              icon={UtensilsCrossed}
              label={c.name}
              count={counts[c._id] ?? 0}
              active={active === c._id}
              onClick={() => onSelect(c._id)}
            />
          ))}
        </div>
      </div>

      {trackedId && (
        <div>
          <p className="mb-2 px-1 text-[11px] font-extrabold tracking-wide text-ink-faint">
            YOUR TABLE
          </p>
          <NavItem icon={Timer} label="Track order" onClick={onTrack} />
        </div>
      )}

      <CartSummary onOpen={onOpenCart} closed={closed} />

      {/* ── Restaurant ki maloomat ─────────────── */}
      <div className="mt-auto rounded-2xl border border-line p-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
            closed ? 'bg-raised-2 text-flame' : 'bg-leaf/12 text-leaf'
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${closed ? 'bg-flame' : 'bg-leaf'}`}
          />
          {closed ? 'Closed right now' : 'Open now'}
        </span>

        {hasHours && (
          <p className="mt-2.5 text-[12px] leading-relaxed text-ink-dim">
            {restaurant.hoursDays}
            {restaurant.hoursDays && restaurant.hoursTime && ' · '}
            {restaurant.hoursTime}
          </p>
        )}

        {restaurant.address && (
          <p className="mt-2.5 flex gap-1.5 text-[12px] leading-relaxed text-ink-faint">
            <MapPin size={12} strokeWidth={2.6} className="mt-0.5 shrink-0" />
            {restaurant.address}
          </p>
        )}

        {restaurant.phone && (
          <a
            href={`tel:${restaurant.phone.replace(/\s/g, '')}`}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-ground py-2.5 text-[12px] font-extrabold text-ink-dim transition-colors hover:bg-raised-2 hover:text-flame"
          >
            <Phone size={13} strokeWidth={2.8} />
            Call the counter
          </a>
        )}

        <p className="mt-3 text-[11px] leading-snug text-ink-faint">
          Nutrition is approximate. Ask our staff about allergens.
        </p>
      </div>
    </div>
  );
}
