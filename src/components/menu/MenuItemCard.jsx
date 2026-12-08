import { Plus, Star, Flame } from 'lucide-react';
import QuantityStepper from '../ui/QuantityStepper';
import DishTile from './DishTile';
import {
  caloriesRange,
  firstBullet,
  hasVariants,
  isSoldOut,
  priceRange,
  variantsOf,
} from '../../utils/menu';

export default function MenuItemCard({
  item,
  quantity,
  onAdd,
  onChangeQuantity,
  onOpen,
  index = 0,
}) {
  const soldOut = isSoldOut(item);
  const sized = hasVariants(item);
  const sizeCount = variantsOf(item).length;

  const price = priceRange(item);
  const kcal = caloriesRange(item);
  const blurb = firstBullet(item.description);

  // Range barabar ho to ek hi number dikhao
  const priceText =
    price.min === price.max ? `Rs ${price.min}` : `From Rs ${price.min}`;
  const kcalText = kcal
    ? kcal.min === kcal.max
      ? `${kcal.min} kcal`
      : `${kcal.min}–${kcal.max} kcal`
    : null;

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

        {sized && !soldOut && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-ground/95 px-2.5 py-1 text-[11px] font-extrabold text-ink-dim backdrop-blur">
            {sizeCount} sizes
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
          {blurb && <p className="mt-1 line-clamp-2 text-xs leading-snug text-ink-dim">{blurb}</p>}
        </button>

        <div className="mt-auto pt-3">
          {kcalText && (
            <span className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-ink-faint tabular-nums">
              <Flame size={11} strokeWidth={2.8} className="text-flame/70" />
              {kcalText}
            </span>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-[15px] font-extrabold text-flame tabular-nums">
              {priceText}
            </span>

            {soldOut ? (
              <span className="text-xs font-medium text-ink-faint">Unavailable</span>
            ) : (
              // Variants wale item ko seedha add nahi kar sakte — pehle size
              // chunni hoti hai, isliye button sheet kholta hai
              (sized || quantity === 0) && (
                <button
                  onClick={() => (sized ? onOpen(item) : onAdd(item))}
                  aria-label={sized ? `Choose a size for ${item.name}` : `Add ${item.name}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-raised-2 text-flame transition-colors hover:bg-honey/55"
                >
                  <Plus size={18} strokeWidth={2.8} />
                </button>
              )
            )}
          </div>

          {/* Stepper apni line pe — 2-column phone layout mein saath nahi samaata.
              Variants wale items pe nahi, kyunki wahan kai sizes ho sakti hain. */}
          {!soldOut && !sized && quantity > 0 && (
            <div className="mt-2.5 flex justify-end">
              <QuantityStepper
                size="sm"
                value={quantity}
                onChange={(q) => onChangeQuantity(item._id, q)}
              />
            </div>
          )}

          {!soldOut && sized && quantity > 0 && (
            <p className="mt-2 text-right text-[11px] font-bold text-leaf tabular-nums">
              {quantity} in your order
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
