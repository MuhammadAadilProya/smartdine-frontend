import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  ReceiptText,
  ChefHat,
  UtensilsCrossed,
  Tags,
  BarChart3,
  QrCode,
  SlidersHorizontal,
  LogOut,
} from 'lucide-react';

const LINKS = [
  { to: '/admin/dashboard', label: 'Today', icon: LayoutGrid },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/kitchen', label: 'Kitchen', icon: ChefHat },
  { to: '/admin/menu', label: 'Menu items', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/qr', label: 'Table QR', icon: QrCode },
  { to: '/admin/settings', label: 'Settings', icon: SlidersHorizontal },
];

export default function Sidebar({ pendingCount = 0, restaurantName = 'SmartDine' }) {
  const navigate = useNavigate();

  const signOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    navigate('/admin/login');
  };

  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem('admin') ?? '{}');
    } catch {
      return {};
    }
  })();

  const initial = (admin.name ?? 'A').charAt(0).toUpperCase();

  return (
    <aside className="flex shrink-0 flex-col gap-7 bg-raised p-5 md:sticky md:top-0 md:h-screen md:w-64">
      <div className="flex items-center gap-3 px-1">
        <div
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-2xl font-display text-base font-extrabold text-white"
          style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
        >
          {restaurantName.charAt(0).toUpperCase()}
        </div>
        <span className="truncate font-display text-lg font-extrabold">{restaurantName}</span>
      </div>

      <nav className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 md:flex-col md:overflow-visible">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex shrink-0 items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold whitespace-nowrap transition-colors',
                isActive
                  ? 'bg-raised-2 text-flame'
                  : 'text-ink-dim hover:bg-ground hover:text-ink',
              ].join(' ')
            }
          >
            <Icon size={18} strokeWidth={2.2} />
            {label}
            {label === 'Orders' && pendingCount > 0 && (
              <span className="ml-auto rounded-full bg-honey px-2 text-xs font-extrabold text-ink tabular-nums">
                {pendingCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto hidden items-center gap-3 border-t border-line pt-4 md:flex">
        <div className="flex size-9 items-center justify-center rounded-xl bg-raised-2 font-extrabold text-flame">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{admin.name ?? 'Admin'}</p>
          <p className="text-xs text-ink-dim">Administrator</p>
        </div>
        <button
          onClick={signOut}
          aria-label="Sign out"
          className="flex size-9 items-center justify-center rounded-xl text-ink-dim transition-colors hover:bg-ground hover:text-ink"
        >
          <LogOut size={16} strokeWidth={2.2} />
        </button>
      </div>

      <button
        onClick={signOut}
        className="flex items-center gap-2 text-sm font-bold text-ink-dim transition-colors hover:text-ink md:hidden"
      >
        <LogOut size={16} strokeWidth={2.2} />
        Sign out
      </button>
    </aside>
  );
}
