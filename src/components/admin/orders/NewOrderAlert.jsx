import { useEffect } from 'react';
import { Bell, BellOff, X } from 'lucide-react';
import { money, orderSummary } from '../../../utils/order';

/**
 * The strip that appears when an order lands while nobody was looking.
 *
 * It clears itself after a while — an alert that stays forever stops
 * being an alert — but the order is still in the list underneath.
 */
export default function NewOrderAlert({
  order,
  onOpen,
  onDismiss,
  muted = false,
  onToggleMute,
  timeout = 20000,
}) {
  useEffect(() => {
    if (!order) return undefined;
    const id = setTimeout(() => onDismiss?.(), timeout);
    return () => clearTimeout(id);
  }, [order, onDismiss, timeout]);

  if (!order) return null;

  const { first, rest } = orderSummary(order);

  return (
    <div
      role="status"
      className="mb-5 flex flex-wrap items-center gap-3.5 rounded-3xl bg-flame px-5 py-4 text-white"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15">
        <Bell size={19} strokeWidth={2.2} />
      </span>

      <span className="min-w-[220px] flex-1">
        <span className="block font-display text-base font-extrabold">
          New order — Table {order.tableNumber}
        </span>
        <span className="block truncate text-[13px] opacity-90">
          {first}
          {rest ? ` · ${rest}` : ''} · {money(order.totalAmount ?? order.total)}
        </span>
      </span>

      <button
        type="button"
        onClick={() => onOpen?.(order)}
        className="rounded-xl bg-white px-4 py-2.5 text-[13px] font-extrabold text-flame hover:opacity-90"
      >
        Open
      </button>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute new order sound' : 'Mute new order sound'}
        className="flex size-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
      >
        {muted ? <BellOff size={17} strokeWidth={2.2} /> : <Bell size={17} strokeWidth={2.2} />}
      </button>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="flex size-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
      >
        <X size={17} strokeWidth={2.4} />
      </button>
    </div>
  );
}
