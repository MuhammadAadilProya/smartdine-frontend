import { Store, Clock, MapPin, Phone, ArrowUpRight } from 'lucide-react';

const DEFAULT_TAGLINE = "Scan, order, and we'll bring it to your table.";

/**
 * Poori chaurai ka footer.
 *
 * Columns flex mein hain, grid mein nahi. Grid ke fixed tracks ke saath
 * jab Hours khaali ho to baqi columns apni jagah chhod kar ajeeb gap bana
 * dete the. Flex mein jitne columns hain, utne hi baith jate hain.
 */
function InfoColumn({ icon: Icon, title, children }) {
  return (
    <div className="min-w-36">
      <p className="mb-2.5 flex items-center gap-2 text-[13px] font-extrabold">
        <Icon size={14} strokeWidth={2.6} className="text-flame" />
        {title}
      </p>
      {children}
    </div>
  );
}

export default function Footer({ restaurant }) {
  const tagline = restaurant.tagline?.trim() || DEFAULT_TAGLINE;
  const hasHours = restaurant.hoursDays || restaurant.hoursTime;
  const closed = !restaurant.isOpen;

  const directions = restaurant.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`
    : null;

  return (
    <footer className="mt-14 border-t border-line bg-raised lg:mt-0">
      <div className="mx-auto max-w-[1920px] px-4 py-12 sm:px-6 lg:py-14 2xl:px-10">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-20">
          {/* ── Brand ─────────────────────────────── */}
          <div className="max-w-sm">
            <div className="mb-4 flex items-center gap-3">
              {restaurant.logo ? (
                <img
                  src={restaurant.logo}
                  alt=""
                  className="size-12 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-white"
                  style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
                >
                  <Store size={22} strokeWidth={2.3} />
                </span>
              )}
              <div className="min-w-0">
                <p className="font-display text-xl font-extrabold leading-tight">
                  {restaurant.name}
                </p>
                <span
                  className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    closed ? 'bg-raised-2 text-flame' : 'bg-leaf/12 text-leaf'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${closed ? 'bg-flame' : 'bg-leaf'}`}
                  />
                  {closed ? 'Closed right now' : 'Open now'}
                </span>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-ink-dim">{tagline}</p>

            <p className="mt-4 text-[13px] leading-relaxed text-ink-faint">
              Scan the QR code at your table, pick what you like, and tell us your table number.
              No app, no queue.
            </p>
          </div>

          {/* ── Info ──────────────────────────────── */}
          <div className="flex flex-wrap gap-10 sm:gap-14 lg:gap-16">
            {hasHours && (
              <InfoColumn icon={Clock} title="Hours">
                <p className="text-[14px] leading-relaxed text-ink-dim">
                  {restaurant.hoursDays}
                  {restaurant.hoursDays && restaurant.hoursTime && <br />}
                  {restaurant.hoursTime}
                </p>
              </InfoColumn>
            )}

            {restaurant.address && (
              <InfoColumn icon={MapPin} title="Find us">
                <p className="max-w-52 text-[14px] leading-relaxed text-ink-dim">
                  {restaurant.address}
                </p>
                <a
                  href={directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-flame transition-colors hover:text-flame-soft"
                >
                  Get directions
                  <ArrowUpRight size={13} strokeWidth={2.8} />
                </a>
              </InfoColumn>
            )}

            {restaurant.phone && (
              <InfoColumn icon={Phone} title="Contact">
                <a
                  href={`tel:${restaurant.phone.replace(/\s/g, '')}`}
                  className="block text-[14px] leading-relaxed text-ink-dim transition-colors hover:text-flame"
                >
                  {restaurant.phone}
                </a>
                <p className="mt-2 text-[13px] text-ink-faint">Dine-in, table service</p>
              </InfoColumn>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1920px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 sm:px-6 2xl:px-10">
          <p className="text-[12px] text-ink-faint">
            Nutrition is approximate. Ask our staff about allergens.
          </p>
          <p className="text-[12px] text-ink-faint">
            © {new Date().getFullYear()} {restaurant.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
