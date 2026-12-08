import { useState } from 'react';
import StatusPill from './StatusPill';
import { advanceOrder, money, orderSummary, statusInfo } from '../../../utils/order';
import { isOverdue, timeAgo } from '../../../utils/time';

/**
 * One order in a list.
 *
 * The whole middle is a button that opens the detail sheet, and the
 * action on the right is its own button — nesting one inside the other
 * would swallow the click and lose keyboard access.
 */
export default function OrderRow({ order, onOpen, onChanged, highlight = false }) {
  const [working, setWorking] = useState(false);

  const info = statusInfo(order.status);
  const { first, rest } = orderSummary(order);
  const late = info.live && isOverdue(order.createdAt);

  const advance = async () => {
    if (working) return;
    setWorking(true);
    try {
      const updated = await advanceOrder(order);
      if (updated) onChanged?.(updated);
    } catch (err) {
      onChanged?.(null, err);
    } finally {
      setWorking(false);
    }
  };

  return (
    <div
      className={`flex items-center gap-3.5 rounded-2xl px-3.5 py-3 transition-colors ${
        highlight ? 'border-2 border-flame bg-ground' : 'border border-line'
      }`}
    >
      {/* Table number — the thing people look for first in a rush */}
      <span className="flex size-[42px] shrink-0 flex-col items-center justify-center rounded-xl bg-ground leading-none">
        <span className="text-[8.5px] font-bold text-ink-faint">TABLE</span>
        <span className="text-[15px] font-extrabold">{order.tableNumber}</span>
      </span>

      <button
        type="button"
        onClick={() => onOpen?.(order)}
        className="min-w-0 flex-1 text-left"
      >
        <span className="block truncate text-sm font-bold">{first}</span>
        {rest && <span className="mt-0.5 block truncate text-xs text-ink-dim">{rest}</span>}
        <span
          className={`mt-0.5 block text-[11.5px] ${
            late ? 'font-bold text-berry' : 'text-ink-faint'
          }`}
        >
          {timeAgo(order.createdAt)}
        </span>
      </button>

      <StatusPill status={order.status} />

      <span className="w-[86px] shrink-0 text-right text-[15px] font-extrabold">
        {money(order.totalAmount ?? order.total)}
      </span>

      {info.action && (
        <button
          type="button"
          onClick={advance}
          disabled={working}
          className="shrink-0 rounded-xl bg-flame px-3.5 py-2 text-[12.5px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {working ? 'Saving…' : info.action}
        </button>
      )}
    </div>
  );
}
