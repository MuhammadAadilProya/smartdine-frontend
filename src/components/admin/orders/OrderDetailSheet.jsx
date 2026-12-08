import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import StatusPill from './StatusPill';
import {
  ORDER_STATUS,
  addonsTotal,
  advanceOrder,
  itemCount,
  money,
  setOrderStatus,
  statusInfo,
} from '../../../utils/order';
import { timeAgo } from '../../../utils/time';

const TRAIL = ['pending', 'preparing', 'served', 'completed'];

/**
 * The whole order, sliding in from the right.
 *
 * This is the screen that proves the data was always there: every line
 * shows its size and its add-ons, priced out.
 */
export default function OrderDetailSheet({ order, open, onClose, onChanged }) {
  const [working, setWorking] = useState(false);

  // Escape closes it — a sheet you can only dismiss with the mouse is a trap
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !order) return null;

  const info = statusInfo(order.status);
  const reached = TRAIL.indexOf(String(order.status ?? '').toLowerCase());
  const extras = addonsTotal(order);
  const total = order.totalAmount ?? order.total ?? 0;

  const run = async (fn) => {
    if (working) return;
    setWorking(true);
    try {
      const updated = await fn();
      if (updated) onChanged?.(updated);
    } catch (err) {
      onChanged?.(null, err);
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close order"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40"
      />

      <aside className="animate-slide-in relative flex h-full w-full max-w-[560px] flex-col overflow-y-auto bg-raised p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold text-ink-faint">
              ORDER #{String(order._id ?? '').slice(-6).toUpperCase()} ·{' '}
              {new Date(order.createdAt).toLocaleString(undefined, {
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
            <h2 className="font-display text-[27px] font-extrabold tracking-tight">
              Table {order.tableNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-xl bg-ground text-ink-dim hover:bg-raised-2"
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* How far along it is */}
        <div className="mb-6 flex gap-1.5">
          {TRAIL.map((key, i) => (
            <div key={key} className="flex-1 text-center">
              <div
                className={`mb-2 h-[5px] rounded-full ${
                  i <= reached ? 'bg-flame' : 'bg-line'
                }`}
              />
              <p
                className={`text-[11.5px] font-extrabold ${
                  i <= reached ? 'text-flame' : 'text-ink-faint'
                }`}
              >
                {ORDER_STATUS[key].label}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-display text-[15px] font-extrabold">What was ordered</h3>
          <StatusPill status={order.status} />
        </div>

        {(order.items ?? []).map((item, i) => {
          const perAddon = (item.addons ?? []).reduce((s, a) => s + (a.price ?? 0), 0);
          const unit = item.price ?? 0;
          return (
            <div key={i} className="mb-2.5 rounded-2xl border border-line px-4 py-3.5">
              <div className="flex justify-between gap-3">
                <p className="text-[14.5px] font-bold">
                  {item.quantity} × {item.name}
                </p>
                <p className="text-[14.5px] font-extrabold">{money(unit * item.quantity)}</p>
              </div>

              {item.variantLabel && (
                <p className="mt-1.5 text-[12.5px] text-ink-dim">
                  Size: <strong>{item.variantLabel}</strong> · {money(unit - perAddon)} each
                </p>
              )}

              {(item.addons ?? []).length > 0 && (
                <p className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.addons.map((a) => (
                    <span
                      key={a.label}
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        a.price > 0 ? 'bg-raised-2 text-flame' : 'bg-leaf/12 text-leaf'
                      }`}
                    >
                      {a.label} · {a.price > 0 ? money(a.price) : 'free'}
                    </span>
                  ))}
                </p>
              )}
            </div>
          );
        })}

        <div className="mb-5 rounded-2xl bg-ground px-4 py-3.5">
          <div className="mb-1.5 flex justify-between text-[13px] text-ink-dim">
            <span>{itemCount(order)} items</span>
            <span>{money(total - extras)}</span>
          </div>
          <div className="mb-2 flex justify-between text-[13px] text-ink-dim">
            <span>Add-ons</span>
            <span>{money(extras)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-[17px] font-extrabold">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
          {info.action && (
            <button
              type="button"
              onClick={() => run(() => advanceOrder(order))}
              disabled={working}
              className="flex-1 rounded-xl bg-flame px-5 py-3 text-sm font-extrabold text-white hover:opacity-90 disabled:opacity-50"
            >
              {working ? 'Saving…' : info.action}
            </button>
          )}
          {info.next && (
            <button
              type="button"
              onClick={() => run(() => setOrderStatus(order._id, 'cancelled'))}
              disabled={working}
              className="rounded-xl border border-line bg-raised px-5 py-3 text-sm font-bold text-berry hover:bg-ground disabled:opacity-50"
            >
              Cancel
            </button>
          )}
        </div>

        <p className="mt-3 text-[11.5px] text-ink-faint">
          Placed {timeAgo(order.createdAt)}
        </p>
      </aside>
    </div>
  );
}
