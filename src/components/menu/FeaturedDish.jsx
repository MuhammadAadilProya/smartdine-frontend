import { caloriesRange, defaultVariant, firstBullet, hasVariants, isSoldOut, priceRange } from '../../utils/menu';

/**
 * "Tonight's special" — woh dish jo admin ne feature kiya hai.
 * Photo ho to woh background banti hai, warna warm gradient.
 */
export default function FeaturedDish({ item, onAdd, onOpen }) {
  const soldOut = isSoldOut(item);
  const sized = hasVariants(item);

  const price = priceRange(item);
  const kcal = caloriesRange(item);
  const blurb = firstBullet(item.description);

  const priceText = price.min === price.max ? `Rs ${price.min}` : `From Rs ${price.min}`;
  const kcalText = kcal
    ? kcal.min === kcal.max
      ? `${kcal.min} kcal`
      : `${kcal.min}–${kcal.max} kcal`
    : null;

  return (
    <section className="pop relative overflow-hidden rounded-3xl">
      {item.image ? (
        <>
          <img src={item.image} alt="" className="absolute inset-0 size-full object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(35,26,20,0.88) 12%, rgba(35,26,20,0.25) 62%, rgba(35,26,20,0.1) 100%)' }}
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: 'linear-gradient(145deg,#B9601F 0%,#D98434 46%,#E8A857 100%)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: 'radial-gradient(64% 80% at 76% 24%, rgba(255,223,168,0.5), transparent 64%)' }}
          />
        </>
      )}

      <div className="relative flex min-h-45 flex-col justify-end p-5 lg:min-h-64 lg:p-7">
        <span className="mb-auto w-fit rounded-full bg-ground px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-flame">
          Tonight's special
        </span>

        <button onClick={() => onOpen(item)} className="mt-4 block text-left">
          <h2 className="font-display text-2xl font-extrabold text-white lg:text-4xl">{item.name}</h2>
          {blurb && <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/85">{blurb}</p>}
        </button>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-display text-xl font-extrabold text-white tabular-nums">
            {priceText}
            {kcalText && <span className="ml-2 text-sm font-bold text-white/70">· {kcalText}</span>}
          </span>

          {soldOut ? (
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white">
              Sold out
            </span>
          ) : (
            // Variants hon to seedha add nahi — pehle size chunni hogi
            <button
              onClick={() => (sized ? onOpen(item) : onAdd(item, 1, defaultVariant(item)))}
              className="rounded-full bg-ground px-5 py-2.5 text-sm font-extrabold text-flame transition-colors hover:bg-raised-2"
            >
              {sized ? 'Choose a size' : 'Add to table'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
