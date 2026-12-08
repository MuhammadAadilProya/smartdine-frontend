import API from '../api/axios';

/**
 * Shared order helpers for the admin screens.
 *
 * The database already stores `variantLabel` and `addons` on every order
 * line — the admin screens simply never read them, which is why two
 * different Zinger Burgers used to render as the same row twice.
 */

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

/**
 * Every status the kitchen moves an order through, in order.
 *
 * `next` is what the one-tap button does; `action` is its label.
 * A status with no `next` is finished and gets no button.
 *
 * Colour carries no meaning on its own — the pill always shows the word
 * too — but it is what lets someone find a pending order at a glance.
 */
export const ORDER_STATUS = {
  pending: {
    label: 'Pending',
    pill: 'bg-raised-2 text-flame',
    next: 'preparing',
    action: 'Start cooking',
    live: true,
  },
  preparing: {
    label: 'Preparing',
    pill: 'bg-honey/30 text-[#7a5a12]',
    next: 'served',
    action: 'Mark served',
    live: true,
  },
  served: {
    label: 'Served',
    pill: 'bg-leaf/12 text-leaf',
    next: 'completed',
    action: 'Close order',
    live: false,
  },
  completed: {
    label: 'Completed',
    pill: 'bg-line text-ink-dim',
    next: null,
    action: null,
    live: false,
  },
  cancelled: {
    label: 'Cancelled',
    pill: 'bg-berry/12 text-berry',
    next: null,
    action: null,
    live: false,
  },
};

const FALLBACK_STATUS = {
  label: 'Unknown',
  pill: 'bg-line text-ink-dim',
  next: null,
  action: null,
  live: false,
};

/** Never throws on a status the front end hasn't heard of. */
export function statusInfo(status) {
  return ORDER_STATUS[String(status ?? '').toLowerCase()] ?? FALLBACK_STATUS;
}

/** The statuses the kitchen still has work to do on. */
export const LIVE_STATUSES = Object.keys(ORDER_STATUS).filter((k) => ORDER_STATUS[k].live);

/** True while the order still belongs on the dashboard's kitchen list. */
export function isLive(order) {
  return statusInfo(order?.status).live;
}

/* ------------------------------------------------------------------ */
/* Lines                                                               */
/* ------------------------------------------------------------------ */

/**
 * One readable line per item, with the size and the add-ons.
 *
 *   2 × Smash Burger (Double)
 *   1 × Fresh Lime Soda (Large) · Salted
 *
 * @param {object} item  An entry from `order.items`.
 * @returns {string}
 */
export function itemLine(item) {
  if (!item) return '';
  const name = item.variantLabel ? `${item.name} (${item.variantLabel})` : item.name;
  const base = `${item.quantity} × ${name}`;
  const extras = (item.addons ?? []).map((a) => a.label).filter(Boolean);
  return extras.length ? `${base} · ${extras.join(', ')}` : base;
}

/** Every line of the order, ready to print. */
export function orderLines(order) {
  return (order?.items ?? []).map(itemLine);
}

/**
 * The two lines a compact row shows: the first item, then everything else
 * folded into one. Keeps a busy list scannable without hiding the detail.
 */
export function orderSummary(order) {
  const lines = orderLines(order);
  if (lines.length === 0) return { first: 'No items', rest: '' };
  if (lines.length === 1) return { first: lines[0], rest: '' };
  if (lines.length === 2) return { first: lines[0], rest: lines[1] };
  return {
    first: lines[0],
    rest: `${lines[1]} + ${lines.length - 2} more`,
  };
}

/** Total number of dishes, not lines — "6 items" rather than "3 items". */
export function itemCount(order) {
  return (order?.items ?? []).reduce((sum, i) => sum + (i.quantity ?? 0), 0);
}

/** What the add-ons added to the bill, across the whole order. */
export function addonsTotal(order) {
  return (order?.items ?? []).reduce((sum, item) => {
    const per = (item.addons ?? []).reduce((s, a) => s + (a.price ?? 0), 0);
    return sum + per * (item.quantity ?? 0);
  }, 0);
}

/** "Rs 2,730" */
export function money(amount) {
  return `Rs ${Number(amount ?? 0).toLocaleString('en-US')}`;
}

/* ------------------------------------------------------------------ */
/* Writing                                                             */
/* ------------------------------------------------------------------ */

/**
 * Move an order to its next status.
 *
 * ──────────────────────────────────────────────────────────────────
 *  CHECK THIS LINE against your own routes file. If your backend uses
 *  `PUT /orders/:id` with `{ status }`, or a different path, change it
 *  here — every screen calls through this one function.
 * ──────────────────────────────────────────────────────────────────
 *
 * @returns {Promise<object>} the updated order from the server
 */
export async function setOrderStatus(orderId, status) {
  const { data } = await API.patch(`/orders/${orderId}/status`, { status });
  return data;
}

/** Advance one step. Returns null when the order is already finished. */
export async function advanceOrder(order) {
  const next = statusInfo(order?.status).next;
  if (!next) return null;
  return setOrderStatus(order._id, next);
}
