/**
 * "Tonight's special" — woh dish jo admin ne feature kiya hai.
 * Photo ho to woh background banti hai, warna warm gradient.
 */
export default function FeaturedDish({ item, onAdd, onOpen }) {
  const soldOut = !item.available;
  const showKcal = item.calories !== null && item.calories !== undefined;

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

      <div className="relative flex min-h-45 flex-col justify-end p-5">
        <span className="mb-auto w-fit rounded-full bg-ground px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-flame">
          Tonight's special
        </span>

        <button onClick={() => onOpen(item)} className="mt-4 block text-left">
          <h2 className="font-display text-2xl font-extrabold text-white">{item.name}</h2>
          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/85">
              {item.description}
            </p>
          )}
        </button>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-display text-xl font-extrabold text-white tabular-nums">
            Rs {item.price}
            {showKcal && (
              <span className="ml-2 text-sm font-bold text-white/70">
                · {Number(item.calories)} kcal
              </span>
            )}
          </span>

          {soldOut ? (
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white">
              Sold out
            </span>
          ) : (
            <button
              onClick={() => onAdd(item)}
              className="rounded-full bg-ground px-5 py-2.5 text-sm font-extrabold text-flame transition-colors hover:bg-raised-2"
            >
              Add to table
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
