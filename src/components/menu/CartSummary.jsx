import { ShoppingBag, Flame } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { labelFor } from '../../utils/menu';

/**
 * Sidebar ke neeche chipka hua cart ka khulasa.
 *
 * Order barhta hua hamesha nazar mein rehta hai aur "Place order" kabhi
 * chhupta nahi — sidebar ka faida mil jata hai aur cart bhi samne rehta hai.
 */
export default function CartSummary({ onOpen, closed = false }) {
  const { lines, count, total, totalCalories, caloriesComplete } = useCart();

  if (lines.length === 0) {
    return (
      <div className="rounded-2xl bg-ground p-4 text-center">
        <ShoppingBag size={20} strokeWidth={2.2} className="mx-auto text-ink-faint" />
        <p className="mt-2 text-[13px] font-bold text-ink-dim">Nothing picked yet</p>
        <p className="mt-0.5 text-[12px] leading-snug text-ink-faint">
          Tap a dish to start your order.
        </p>
      </div>
    );
  }

  // Lambi list sidebar ko kha jati hai — teen dikhao, baqi ginti mein
  const shown = lines.slice(0, 3);
  const hidden = lines.length - shown.length;

  return (
    <div className="rounded-2xl bg-ground p-4">
      <div className="mb-3 flex items-center gap-2">
        <ShoppingBag size={15} strokeWidth={2.6} className="text-flame" />
        <span className="text-[13px] font-extrabold">Your order</span>
        <span className="ml-auto rounded-full bg-flame px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums">
          {count}
        </span>
      </div>

      <ul className="mb-3 flex flex-col gap-1">
        {shown.map((line) => (
          <li key={line.key} className="truncate text-[12px] leading-snug text-ink-dim">
            {line.quantity}× {labelFor(line.name, line.variantLabel)}
          </li>
        ))}
        {hidden > 0 && (
          <li className="text-[12px] font-semibold text-ink-faint">
            +{hidden} more
          </li>
        )}
      </ul>

      <div className="mb-3 flex items-baseline justify-between gap-2">
        <span className="font-display text-xl font-extrabold text-flame tabular-nums">
          Rs {total}
        </span>
        {totalCalories > 0 && (
          <span className="flex items-center gap-1 text-[11px] font-bold text-ink-faint tabular-nums">
            <Flame size={11} strokeWidth={2.8} />
            {caloriesComplete ? '' : '~'}
            {totalCalories.toLocaleString()}
          </span>
        )}
      </div>

      <button
        onClick={onOpen}
        disabled={closed}
        className="w-full rounded-2xl bg-flame py-3 text-[13px] font-extrabold text-white transition-colors hover:bg-flame-soft disabled:opacity-55"
      >
        {closed ? 'Kitchen is closed' : 'Review order'}
      </button>
    </div>
  );
}
