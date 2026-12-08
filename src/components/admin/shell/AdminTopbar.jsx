import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, ChevronDown, LogOut, Search } from 'lucide-react';
import ServiceStatusSwitch from './ServiceStatusSwitch';
import { money, orderSummary } from '../../../utils/order';
import { timeAgo } from '../../../utils/time';

/**
 * The bar across the top of every admin page.
 *
 * Holds the page title, the service-state switch, the notifications
 * bell and the profile menu. It is sticky and glassy, so content
 * scrolls under it rather than behind a hard edge.
 */
export default function AdminTopbar({
  title,
  subtitle,
  liveOrders = [],
  serviceState = 'open',
  onServiceChange,
  serviceSaving = false,
  muted = false,
  onToggleMute,
  onOpenOrder,
  user = { name: 'Aadil', role: 'Administrator' },
  onSignOut,
  right = null,
}) {
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bellRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const away = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      setBellOpen(false);
      setMenuOpen(false);
    };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, []);

  return (
    <header
      className="ad-glass sticky top-0 z-40 border-b px-6 py-3.5"
      style={{ borderColor: 'var(--ad-line)' }}
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="ad-title truncate">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 truncate text-[12.5px]" style={{ color: 'var(--ad-faint)' }}>
              {subtitle}
            </p>
          )}
        </div>

        {right}

        <label className="ad-raise hidden items-center gap-2.5 px-3.5 py-2 lg:flex">
          <Search size={15} strokeWidth={2.2} style={{ color: 'var(--ad-faint)' }} />
          <span className="sr-only">Search orders and dishes</span>
          <input
            type="search"
            placeholder="Search orders, dishes, tables"
            className="w-[210px] border-0 bg-transparent text-[13px] outline-none placeholder:text-[var(--ad-faint)]"
            style={{ color: 'var(--ad-text)' }}
          />
        </label>

        <ServiceStatusSwitch
          value={serviceState}
          onChange={onServiceChange}
          saving={serviceSaving}
        />

        {/* Notifications */}
        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setBellOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={bellOpen}
            aria-label={`Notifications, ${liveOrders.length} waiting`}
            className="ad-btn relative px-2.5"
          >
            <Bell size={17} strokeWidth={2.2} />
            {liveOrders.length > 0 && (
              <span
                className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] font-extrabold text-white"
                style={{ background: 'var(--ad-flame)' }}
              >
                {liveOrders.length}
              </span>
            )}
          </button>

          {bellOpen && (
            <div
              className="ad-panel ad-enter absolute right-0 z-50 mt-2 w-[330px] overflow-hidden"
              style={{ boxShadow: '0 18px 44px rgba(0,0,0,.45)' }}
            >
              <div
                className="flex items-center justify-between border-b px-4 py-3"
                style={{ borderColor: 'var(--ad-line-soft)' }}
              >
                <span className="ad-h2 text-[14px]">Waiting on the kitchen</span>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="ad-btn ad-btn-ghost px-2 py-1"
                  aria-label={muted ? 'Unmute new order sound' : 'Mute new order sound'}
                >
                  {muted ? <BellOff size={15} /> : <Bell size={15} />}
                </button>
              </div>

              {liveOrders.length === 0 ? (
                <p className="px-4 py-6 text-center text-[13px]" style={{ color: 'var(--ad-faint)' }}>
                  Nothing waiting — the kitchen is clear.
                </p>
              ) : (
                <ul className="max-h-[340px] overflow-y-auto p-1.5">
                  {liveOrders.slice(0, 8).map((order) => (
                    <li key={order._id}>
                      <button
                        type="button"
                        onClick={() => {
                          setBellOpen(false);
                          onOpenOrder?.(order);
                        }}
                        className="w-full rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--ad-panel-2)]"
                      >
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-[13px] font-extrabold">
                            Table {order.tableNumber}
                          </span>
                          <span className="text-[12px] font-bold" style={{ color: 'var(--ad-gold)' }}>
                            {money(order.totalAmount ?? order.total)}
                          </span>
                        </span>
                        <span
                          className="mt-0.5 block truncate text-[12px]"
                          style={{ color: 'var(--ad-muted)' }}
                        >
                          {orderSummary(order).first}
                        </span>
                        <span className="mt-0.5 block text-[11px]" style={{ color: 'var(--ad-faint)' }}>
                          {timeAgo(order.createdAt)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="ad-btn pl-1.5 pr-2.5"
          >
            <span
              className="flex size-7 items-center justify-center rounded-lg text-[12px] font-extrabold"
              style={{ background: 'color-mix(in oklab, var(--ad-gold) 20%, transparent)', color: 'var(--ad-gold)' }}
              aria-hidden="true"
            >
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden text-[13px] font-bold sm:inline">{user.name}</span>
            <ChevronDown size={15} strokeWidth={2.4} style={{ color: 'var(--ad-faint)' }} />
          </button>

          {menuOpen && (
            <div
              className="ad-panel ad-enter absolute right-0 z-50 mt-2 w-[220px] overflow-hidden p-1.5"
              style={{ boxShadow: '0 18px 44px rgba(0,0,0,.45)' }}
            >
              <div className="px-3 py-2.5">
                <p className="text-[13.5px] font-extrabold">{user.name}</p>
                <p className="text-[11.5px]" style={{ color: 'var(--ad-faint)' }}>
                  {user.role}
                </p>
              </div>
              <div className="my-1 h-px" style={{ background: 'var(--ad-line-soft)' }} />
              <button
                type="button"
                onClick={onSignOut}
                className="ad-btn ad-btn-ghost ad-btn-danger w-full justify-start"
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
