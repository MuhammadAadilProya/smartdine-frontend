import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Receipt,
  ChefHat,
  UtensilsCrossed,
  Tag,
  BarChart3,
  QrCode,
  SlidersHorizontal,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

/* ============================================================
   CHECK THIS ARRAY FIRST — it is the only thing in this file
   tied to your router. The paths below are guesses from the
   labels in your old sidebar. Open your routes file and make
   each `to` match. Everything else works as it stands.
   ============================================================ */
const NAV = [
  { to: '/admin', end: true, label: 'Today', icon: LayoutGrid },
  { to: '/admin/orders', label: 'Orders', icon: Receipt, badge: 'liveCount' },
  { to: '/admin/kitchen', label: 'Kitchen', icon: ChefHat },
  { to: '/admin/menu', label: 'Menu items', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/qr', label: 'Table QR', icon: QrCode },
  { to: '/admin/settings', label: 'Settings', icon: SlidersHorizontal },
];

/**
 * Admin sidebar.
 *
 * Collapsed it keeps the icons and falls back to the native tooltip, so
 * the rail stays usable at 76px without pulling in a tooltip library.
 *
 * The active entry is marked twice — a gold bar on the left edge and a
 * tinted background — so it reads even for someone who cannot tell the
 * two shades apart.
 */
export default function Sidebar({
  collapsed = false,
  onToggle,
  counts = {},
  user = { name: 'Aadil', role: 'Administrator' },
  onSignOut,
}) {
  return (
    <aside
      className={`ad-glass sticky top-0 flex h-screen shrink-0 flex-col border-r py-4 transition-[width] duration-200 ${
        collapsed ? 'w-[76px] px-3' : 'w-[248px] px-4'
      }`}
      style={{ borderColor: 'var(--ad-line)' }}
    >
      {/* Brand */}
      <div className={`mb-6 flex items-center gap-3 ${collapsed ? 'justify-center' : 'px-1'}`}>
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
          style={{ background: 'linear-gradient(145deg,#f0a93b,#a44e13)' }}
          aria-hidden="true"
        >
          S
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-extrabold leading-tight">
              SmartDine
            </span>
            <span className="ad-eyebrow block">Admin portal</span>
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {NAV.map(({ to, end, label, icon: Icon, badge }) => {
          const count = badge ? counts[badge] : 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-xl py-2.5 text-[13.5px] font-bold transition-colors ${
                  collapsed ? 'justify-center px-0' : 'px-3'
                } ${
                  isActive
                    ? 'text-[var(--ad-gold)]'
                    : 'text-[var(--ad-muted)] hover:text-[var(--ad-text)]'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: 'color-mix(in oklab, var(--ad-gold) 13%, transparent)' }
                  : undefined
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full"
                      style={{ background: 'var(--ad-gold)' }}
                    />
                  )}
                  <Icon size={18} strokeWidth={2.1} className="shrink-0" />
                  {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 text-[10.5px] font-extrabold text-white ${
                        collapsed ? 'absolute right-1 top-1' : ''
                      }`}
                      style={{ background: 'var(--ad-flame)' }}
                    >
                      {count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Who is signed in */}
      <div
        className={`mt-3 flex items-center gap-2.5 border-t pt-3 ${collapsed ? 'justify-center' : ''}`}
        style={{ borderColor: 'var(--ad-line-soft)' }}
      >
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-extrabold"
          style={{
            background: 'color-mix(in oklab, var(--ad-gold) 20%, transparent)',
            color: 'var(--ad-gold)',
          }}
          aria-hidden="true"
        >
          {user.name.slice(0, 1).toUpperCase()}
        </span>

        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-bold">{user.name}</span>
              <span className="block truncate text-[11px]" style={{ color: 'var(--ad-faint)' }}>
                {user.role}
              </span>
            </span>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="ad-btn ad-btn-ghost px-2 py-1.5"
            >
              <LogOut size={16} strokeWidth={2.1} />
            </button>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onToggle}
        className="ad-btn ad-btn-ghost mt-2 w-full"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </aside>
  );
}

export { NAV as ADMIN_NAV };
