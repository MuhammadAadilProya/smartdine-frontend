import { useCallback, useEffect, useRef, useState } from 'react';
import API from '../api/axios';
import { isLive } from '../utils/order';

const MUTE_KEY = 'smartdine.admin.muted';

/**
 * A short two-note chime, generated in the browser.
 *
 * No audio file to ship, host or 404 — and nothing plays until the first
 * real click somewhere on the page, which is what browsers require anyway.
 */
function playChime() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [880, 1174.7].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.22, now + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.16 + 0.34);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 0.36);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch {
    // An audio failure must never take the dashboard down with it
  }
}

/**
 * Keeps the admin dashboard current without anyone pressing refresh.
 *
 * Every `interval` ms it refetches the orders, works out which ones are
 * new since the last round, and — when there are any — rings once, puts
 * the count in the tab title and hands the newest order back so the page
 * can show its banner.
 *
 * @param {object}  [options]
 * @param {number}  [options.interval=10000]  ms between polls
 * @param {string}  [options.title='SmartDine admin']  base document title
 * @param {boolean} [options.enabled=true]
 */
export default function useLiveOrders({
  interval = 10000,
  title = 'SmartDine admin',
  enabled = true,
} = {}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [arrival, setArrival] = useState(null);
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1');

  // Ids we have already seen, so a restart doesn't ring for old orders
  const seen = useRef(null);
  const mountedRef = useRef(true);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      localStorage.setItem(MUTE_KEY, m ? '0' : '1');
      return !m;
    });
  }, []);

  const dismiss = useCallback(() => setArrival(null), []);

  /** Swap one order in place after a status change — no refetch needed. */
  const replace = useCallback((updated) => {
    if (!updated?._id) return;
    setOrders((list) => list.map((o) => (o._id === updated._id ? updated : o)));
  }, []);

  const load = useCallback(async ({ quiet = false } = {}) => {
    try {
      const { data } = await API.get('/orders');
      if (!mountedRef.current) return;

      const list = Array.isArray(data) ? data : (data?.orders ?? []);
      setOrders(list);
      setError(false);

      const ids = new Set(list.map((o) => o._id));

      if (seen.current === null) {
        // First load: remember everything, announce nothing
        seen.current = ids;
      } else {
        const fresh = list.filter((o) => !seen.current.has(o._id));
        seen.current = ids;

        if (fresh.length > 0 && !quiet) {
          setArrival(fresh[0]);
          if (!muted) playChime();
        }
      }
    } catch {
      if (mountedRef.current) setError(true);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [muted]);

  // Poll
  useEffect(() => {
    mountedRef.current = true;
    if (!enabled) return undefined;

    load({ quiet: true });
    const id = setInterval(load, interval);

    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [enabled, interval, load]);

  // Count in the tab title, so it reads even from another tab
  const liveCount = orders.filter(isLive).length;

  useEffect(() => {
    document.title = liveCount > 0 ? `(${liveCount}) ${title}` : title;
    return () => {
      document.title = title;
    };
  }, [liveCount, title]);

  return {
    orders,
    liveOrders: orders.filter(isLive),
    liveCount,
    loading,
    error,
    arrival,
    dismiss,
    muted,
    toggleMute,
    refresh: () => load({ quiet: true }),
    replace,
  };
}
