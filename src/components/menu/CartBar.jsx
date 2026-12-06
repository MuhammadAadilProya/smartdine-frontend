import { ShoppingBag, ChevronRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartBar({ onOpen }) {
  const { count, total } = useCart();

  if (count === 0) return null;

  return (
    <div className="animate-rise-in fixed inset-x-0 bottom-0 z-30 px-5 pb-5">
      <button
        onClick={onOpen}
        className="pop mx-auto flex w-full max-w-lg items-center gap-3.5 rounded-3xl px-5 py-4 text-left text-white"
        style={{ background: 'linear-gradient(135deg,#C96A22,#A44E13)' }}
      >
        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-2xl bg-white/20">
          <ShoppingBag size={18} strokeWidth={2.4} />
          <span
            key={count}
            className="animate-bump absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-honey text-[11px] font-extrabold text-ink tabular-nums"
          >
            {count}
          </span>
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-white/85">
            {count === 1 ? '1 thing' : `${count} things`} for your table
          </span>
          <span className="block font-display text-lg font-extrabold tabular-nums">Rs {total}</span>
        </span>

        <ChevronRight size={20} strokeWidth={2.8} className="shrink-0" />
      </button>
    </div>
  );
}
