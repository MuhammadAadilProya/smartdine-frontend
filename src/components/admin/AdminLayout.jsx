import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import AdminTopbar from './shell/AdminTopbar';

const COLLAPSE_KEY = 'smartdine.admin.sidebar';

/**
 * The frame every admin page sits inside.
 *
 * Works both ways, so it fits whichever shape your router already uses:
 *
 *   // as a layout route
 *   <Route element={<AdminLayout />}>
 *     <Route path="/admin" element={<Dashboard />} />
 *   </Route>
 *
 *   // or wrapping a page directly
 *   <AdminLayout title="Overview"><Dashboard /></AdminLayout>
 *
 * Every prop is optional. With none it still renders — the header shows
 * a default title and the bell is empty — so you can drop it in first
 * and wire the data afterwards.
 */
export default function AdminLayout({
  title = 'Overview',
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
  headerRight,
  children,
}) {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSE_KEY) === '1',
  );

  const toggle = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      return !c;
    });
  }, []);

  // Below 1100px the rail collapses on its own — 248px of sidebar on a
  // tablet leaves too little for the orders list
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1100px)');
    const apply = (e) => {
      if (e.matches) setCollapsed(true);
    };
    apply(mq);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return (
    <div className="ad-shell flex">
      <Sidebar
        collapsed={collapsed}
        onToggle={toggle}
        counts={{ liveCount: liveOrders.length }}
        user={user}
        onSignOut={onSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          title={title}
          subtitle={subtitle}
          liveOrders={liveOrders}
          serviceState={serviceState}
          onServiceChange={onServiceChange}
          serviceSaving={serviceSaving}
          muted={muted}
          onToggleMute={onToggleMute}
          onOpenOrder={onOpenOrder}
          user={user}
          onSignOut={onSignOut}
          right={headerRight}
        />

        <main className="min-w-0 flex-1 px-6 py-6">{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}
