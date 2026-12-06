import { Plus, Star } from 'lucide-react';
import QuantityStepper from '../ui/QuantityStepper';
import DishTile from './DishTile';
import { CaloriesTag } from './Nutrition';

export default function MenuItemCard({ item, quantity, onAdd, onChangeQuantity, onOpen, index = 0 }) {
  const soldOut = !item.available;

  return (
    <article
      className={`animate-rise-in flex flex-col overflow-hidden rounded-3xl bg-raised ${
        soldOut ? 'pop-flat opacity-60' : 'pop'
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <button
        onClick={() => !soldOut && onOpen(item)}
        disabled={soldOut}
        aria-label={`View ${item.name}`}
        className="relative block w-full"
      >
        <DishTile
          src={item.image}
          className="aspect-square w-full"
          iconSize={34}
          rounded="rounded-none"
        />

        {item.isFeatured && (
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-ground/95 px-2.5 py-1 text-[11px] font-extrabold text-flame backdrop-blur">
            <Star size={11} strokeWidth={2.8} className="fill-honey text-honey" />
            Special
          </span>
        )}

        {soldOut && (
          <span className="absolute inset-0 flex items-center justify-center bg-ink/55 text-xs font-bold text-white">
            Sold out
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-3.5">
        <button
          onClick={() => !soldOut && onOpen(item)}
          disabled={soldOut}
          className="block text-left"
        >
          <h3 className="line-clamp-2 font-display text-[15px] font-extrabold leading-tight">
            {item.name}
          </h3>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-snug text-ink-dim">
              {item.description}
            </p>
          )}
        </button>

        <div className="mt-auto pt-3">
          {/* Calories set na ho to yeh kuch render nahi karta — gap bhi nahi aata */}
          <CaloriesTag calories={item.calories} className="mb-1.5" />

          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-[15px] font-extrabold text-flame tabular-nums">
              Rs {item.price}
            </span>

            {soldOut ? (
              <span className="text-xs font-medium text-ink-faint">Unavailable</span>
            ) : (
              quantity === 0 && (
                <button
                  onClick={() => onAdd(item)}
                  aria-label={`Add ${item.name} to your order`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-raised-2 text-flame transition-colors hover:bg-honey/55"
                >
                  <Plus size={18} strokeWidth={2.8} />
                </button>
              )
            )}
          </div>

          {/* Stepper apni line pe — 2-column phone layout mein saath nahi samaata */}
          {!soldOut && quantity > 0 && (
            <div className="mt-2.5 flex justify-end">
              <QuantityStepper
                size="sm"
                value={quantity}
                onChange={(q) => onChangeQuantity(item._id, q)}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
