import { useEffect, useMemo, useState } from 'react';
import { ReceiptText } from 'lucide-react';
import API from '../../api/axios';
import { labelFor } from '../../utils/menu';

const STATUSES = ['pending', 'preparing', 'served', 'completed'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('active');
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const { data } = await API.get('/orders');
      setOrders(data);
    } catch {
      setError('Could not load orders.');
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders');
        if (!cancelled) setOrders(data);
      } catch {
        if (!cancelled) setError('Could not load orders.');
      }
    };

    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const changeStatus = async (id, status) => {
    try {
      await API.put(`/orders/${id}`, { status });
      loadOrders();
    } catch {
      setError('Could not update order.');
    }
  };

  const activeCount = orders.filter((o) => o.status !== 'completed').length;
  const completedCount = orders.length - activeCount;

  const tableGroups = useMemo(() => {
    const visible = orders.filter((o) =>
      tab === 'active' ? o.status !== 'completed' : o.status === 'completed'
    );

    const grouped = visible.reduce((groups, order) => {
      const key = order.tableNumber;
      if (!groups[key]) groups[key] = [];
      groups[key].push(order);
      return groups;
    }, {});

    return Object.entries(grouped).sort((a, b) => Number(a[0]) - Number(b[0]));
  }, [orders, tab]);

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Orders</h1>
        <p className="mt-2 text-ink-dim">Grouped by table, newest first.</p>
      </div>

      <div className="mb-7 flex gap-2.5">
        {[
          ['active', `Active (${activeCount})`],
          ['completed', `Completed (${completedCount})`],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
              tab === key ? 'bg-flame text-white' : 'pop-sm bg-raised text-ink-dim hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      {tableGroups.length === 0 ? (
        <div className="pop-flat flex flex-col items-center rounded-3xl bg-raised px-6 py-14 text-center">
          <div
            className="mb-5 flex size-14 items-center justify-center rounded-2xl text-white"
            style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
          >
            <ReceiptText size={24} strokeWidth={2.2} />
          </div>
          <h3 className="font-display text-2xl font-extrabold">
            {tab === 'active' ? 'Nothing cooking' : 'No completed orders yet'}
          </h3>
          <p className="mt-2 text-ink-dim">
            {tab === 'active'
              ? 'New orders land here the moment a customer places one.'
              : 'Finished orders move here so the active list stays clear.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {tableGroups.map(([table, tableOrders]) => {
            const tableTotal = tableOrders.reduce((sum, o) => sum + o.totalPrice, 0);

            return (
              <section key={table}>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-2xl font-extrabold">Table {table}</h2>
                  <span className="text-sm text-ink-dim">
                    {tableOrders.length} {tableOrders.length === 1 ? 'order' : 'orders'} · Rs{' '}
                    {tableTotal}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {tableOrders.map((order, index) => (
                    <div key={order._id} className="pop-flat rounded-3xl bg-raised p-5">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold">
                            {index === 0 ? 'First order' : `Order ${index + 1}`}
                          </p>
                          <p className="text-sm text-ink-dim">
                            {new Date(order.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <span className="font-display text-lg font-extrabold text-flame tabular-nums">
                          Rs {order.totalPrice}
                        </span>
                      </div>

                      <div className="mb-5 flex flex-col gap-1 text-sm">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between gap-3 text-ink-dim">
                            <span>
                              {item.quantity} × {labelFor(item.name, item.variantLabel)}
                              {item.addons?.length > 0 && (
                                <span className="block text-xs text-ink-faint">
                                  {item.addons.map((a) => a.label).join(' · ')}
                                </span>
                              )}
                            </span>
                            <span className="shrink-0 tabular-nums">
                              Rs {item.price * item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {STATUSES.map((status) => (
                          <button
                            key={status}
                            onClick={() => changeStatus(order._id, status)}
                            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                              order.status === status
                                ? 'bg-flame text-white'
                                : 'bg-ground text-ink-dim hover:text-ink'
                            }`}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
