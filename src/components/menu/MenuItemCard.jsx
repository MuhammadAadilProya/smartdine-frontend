import { Plus, UtensilsCrossed } from 'lucide-react';
import QuantityStepper from '../ui/QuantityStepper';
 
export default function MenuItemCard({ item, quantity, onAdd, onChangeQuantity, onOpen, index = 0 }) {
  const soldOut = !item.available;
 
  return (
    <article
      className={`animate-rise-in group relative flex overflow-hidden rounded-3xl border-2 border-ink bg-raised ${
        soldOut ? 'pop-flat opacity-60' : 'pop'
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <button
        onClick={() => !soldOut && onOpen(item)}
        disabled={soldOut}
        className="relative w-32 shrink-0 overflow-hidden border-r-2 border-ink sm:w-36"
        aria-label={`View ${item.name}`}
      >
        {item.image ? (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-raised-2 text-ink-faint">
            <UtensilsCrossed size={22} />
          </div>
        )}
 
        {soldOut && (
          <span className="absolute left-2 top-2 rounded-lg border-2 border-ink bg-raised px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide">
            Sold out
          </span>
        )}
      </button>
 
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <button onClick={() => !soldOut && onOpen(item)} disabled={soldOut} className="text-left">
          <h3 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">
            {item.name}
          </h3>
          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-dim">
              {item.description}
            </p>
          )}
        </button>
 
        <div className="mt-4 flex items-center justify-between gap-3">
          {/* Price as a sticker, not plain text — it's what people scan for */}
          <span className="-rotate-2 rounded-lg border-2 border-ink bg-honey px-2.5 py-1 font-display text-base font-extrabold tabular-nums">
            Rs {item.price}
          </span>
 
          {soldOut ? (
            <span className="text-sm font-medium text-ink-faint">Unavailable</span>
          ) : quantity > 0 ? (
            <QuantityStepper
              size="sm"
              value={quantity}
              onChange={(q) => onChangeQuantity(item._id, q)}
            />
          ) : (
            <button
              onClick={() => onAdd(item)}
              className="pop-sm flex items-center gap-1.5 rounded-xl border-2 border-ink bg-flame px-4 py-2 text-sm font-bold text-white"
            >
              <Plus size={15} strokeWidth={3} />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
 