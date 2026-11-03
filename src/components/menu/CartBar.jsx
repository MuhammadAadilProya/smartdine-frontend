import { ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
 
export default function CartBar({ onOpen }) {
  const { count, total } = useCart();
 
  if (count === 0) return null;
 
  return (
    <div className="animate-rise-in fixed inset-x-0 bottom-0 z-30 px-4 pb-5">
      <button
        onClick={onOpen}
        className="pop mx-auto flex w-full max-w-lg items-center justify-between gap-4 rounded-2xl border-2 border-ink bg-flame px-5 py-4 text-white"
      >
        <span className="flex items-center gap-3">
          <span className="relative">
            <ShoppingBag size={21} strokeWidth={2.5} />
            <span
              key={count}
              className="animate-bump absolute -right-2.5 -top-2.5 flex size-5 items-center justify-center rounded-full border-2 border-ink bg-honey text-[11px] font-extrabold text-ink tabular-nums"
            >
              {count}
            </span>
          </span>
          <span className="font-display text-lg font-extrabold">Review order</span>
        </span>
 
        <span className="font-display text-xl font-extrabold tabular-nums">Rs {total}</span>
      </button>
    </div>
  );
}
 
