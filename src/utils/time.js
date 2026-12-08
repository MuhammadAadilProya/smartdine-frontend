/**
 * Human-readable timestamps for the admin screens.
 *
 * The old list printed raw minutes, so a two-day-old order read as
 * "2861 min ago" — a number nobody can parse at a glance. These helpers
 * switch units as the gap grows.
 */

/**
 * "just now" → "45 min ago" → "3 hours ago" → "2 days ago".
 *
 * @param {string|number|Date} value  Anything `new Date()` accepts.
 * @param {Date} [now]  Override for tests.
 * @returns {string}
 */
export function timeAgo(value, now = new Date()) {
  const then = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(then.getTime())) return '';

  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return 'just now';

  const minutes = Math.floor(seconds / 60);
  // Minutes stay readable up to about three quarters of an hour.
  if (minutes < 45) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;

  const days = Math.round(hours / 24);
  if (days < 7) return days === 1 ? 'yesterday' : `${days} days ago`;

  const weeks = Math.round(days / 7);
  if (weeks < 5) return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;

  return then.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/**
 * True when the order is old enough that the counter should go red.
 * Used on pending and preparing rows only — a finished order is never late.
 */
export function isOverdue(value, minutes = 25, now = new Date()) {
  const then = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(then.getTime())) return false;
  return (now - then) / 60000 >= minutes;
}

/** "Wednesday, 9 December" — the date line above the dashboard heading. */
export function longDate(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** "Good morning" / "Good afternoon" / "Good evening". */
export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
