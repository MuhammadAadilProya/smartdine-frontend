import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText, Coins, Clock, UtensilsCrossed, Download } from 'lucide-react';
import API from '../../api/axios';

function isToday(iso) {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

function minutesAgo(iso) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}

function StatTile({ icon: Icon, label, value, note, tone = 'plain' }) {
  const amber = tone === 'amber';
  return (
    <div className={`pop-flat rounded-3xl p-5 ${amber ? 'bg-raised-2' : 'bg-raised'}`}>
      <div className={`flex items-center gap-2 text-[13px] font-bold ${amber ? 'text-flame' : 'text-ink-dim'}`}>
        <Icon size={15} strokeWidth={2.4} />
        {label}
      </div>
      <div className="mt-2.5 font-display text-3xl font-extrabold tabular-nums">{value}</div>
      <div className={`mt-1 text-[13px] ${amber ? 'text-flame/75' : 'text-ink-dim'}`}>{note}</div>
    </div>
  );
}

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        const [ordersRes, menuRes] = await Promise.all([API.get('/orders'), API.get('/menu')]);
        if (!cancelled) {
          setOrders(ordersRes.data);
          setItems(menuRes.data);
        }
      } catch {
        if (!cancelled) setError('Could not load the dashboard.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    const interval = setInterval(fetchAll, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const stats = useMemo(() => {
    const todays = orders.filter((o) => isToday(o.createdAt));
    const active = orders.filter((o) => o.status !== 'completed');
    const lastHour = todays.filter((o) => minutesAgo(o.createdAt) <= 60);
    const oldestActive = active.length
      ? Math.max(...active.map((o) => minutesAgo(o.createdAt)))
      : null;

    const tally = new Map();
    for (const order of orders) {
      for (const line of order.items ?? []) {
        tally.set(line.name, (tally.get(line.name) ?? 0) + line.quantity);
      }
    }
    const sellers = [...tally.entries()]
      .map(([name, sold]) => ({ name, sold }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);
    const top = sellers[0]?.sold ?? 1;

    return {
      todayCount: todays.length,
      todayRevenue: todays.reduce((sum, o) => sum + o.totalPrice, 0),
      lastHour: lastHour.length,
      activeCount: active.length,
      oldestActive,
      itemCount: items.length,
      soldOut: items.filter((i) => !i.available).length,
      sellers: sellers.map((s) => ({ ...s, width: `${Math.round((s.sold / top) * 100)}%` })),
      recent: orders.slice(0, 5),
    };
  }, [orders, items]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const headline = loading
    ? 'Loading your day…'
    : stats.activeCount === 0
      ? 'Nothing cooking right now'
      : `${stats.activeCount} ${stats.activeCount === 1 ? 'order is' : 'orders are'} in the kitchen`;

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink-dim">{greeting}</p>
          <h1 className="mt-1.5 font-display text-4xl font-extrabold sm:text-5xl">{headline}</h1>
        </div>
        <Link
          to="/admin/qr"
          className="pop inline-flex items-center gap-2 rounded-2xl bg-flame px-5 py-3 font-bold text-white transition-colors hover:bg-flame-soft"
        >
          <Download size={17} strokeWidth={2.4} />
          Table QR
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-36 rounded-3xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              icon={ReceiptText}
              label="Orders today"
              value={stats.todayCount}
              note={`${stats.lastHour} in the last hour`}
            />
            <StatTile
              icon={Coins}
              label="Taken today"
              value={`Rs ${stats.todayRevenue.toLocaleString()}`}
              note="Before tax"
              tone="amber"
            />
            <StatTile
              icon={Clock}
              label="Still cooking"
              value={stats.activeCount}
              note={
                stats.oldestActive == null
                  ? 'Nothing waiting'
                  : `Oldest waiting ${stats.oldestActive} min`
              }
            />
            <StatTile
              icon={UtensilsCrossed}
              label="On the menu"
              value={stats.itemCount}
              note={stats.soldOut ? `${stats.soldOut} marked sold out` : 'All available'}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-start gap-5">
            <section className="pop-flat min-w-0 flex-[2_1_380px] rounded-3xl bg-raised p-6">
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold">In the kitchen</h2>
                <Link to="/admin/orders" className="text-sm font-bold text-flame hover:underline">
                  See every order
                </Link>
              </div>

              {stats.recent.length === 0 ? (
                <p className="py-6 text-ink-dim">No orders yet today.</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {stats.recent.map((order) => (
                    <li
                      key={order._id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl bg-ground px-4 py-3"
                    >
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-raised font-display text-base font-extrabold tabular-nums">
                        {order.tableNumber}
                      </div>
                      <div className="min-w-0 flex-[1_1_180px]">
                        <p className="truncate text-sm font-bold">
                          {(order.items ?? []).map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                        </p>
                        <p className="mt-0.5 text-[13px] text-ink-dim">
                          Ordered {minutesAgo(order.createdAt)} min ago
                        </p>
                      </div>
                      <span className="rounded-full bg-raised-2 px-3 py-1 text-xs font-bold capitalize text-flame">
                        {order.status}
                      </span>
                      <span className="min-w-[84px] text-right font-display text-base font-extrabold tabular-nums">
                        Rs {order.totalPrice}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="pop-flat min-w-0 flex-[1_1_260px] rounded-3xl bg-raised p-6">
              <h2 className="mb-4 font-display text-2xl font-extrabold">Selling best</h2>

              {stats.sellers.length === 0 ? (
                <p className="py-6 text-ink-dim">Nothing sold yet.</p>
              ) : (
                <ol className="flex flex-col gap-3.5">
                  {stats.sellers.map((dish) => (
                    <li key={dish.name}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-bold">{dish.name}</span>
                        <span className="shrink-0 text-[13px] font-semibold text-ink-dim">
                          {dish.sold} sold
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ground">
                        <div className="h-full rounded-full bg-flame" style={{ width: dish.width }} />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
