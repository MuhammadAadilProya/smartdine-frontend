import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Volume2, VolumeX, Maximize, ArrowLeft, ChefHat } from 'lucide-react';
import API from '../../api/axios';

const minutesSince = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));

// Order jitna purana, utna urgent — rang se dikh jata hai
function urgency(mins) {
  if (mins >= 12) return { strip: 'bg-berry text-white', label: 'Running late' };
  if (mins >= 6) return { strip: 'bg-honey text-ink', label: 'Getting on' };
  return { strip: 'bg-leaf text-white', label: 'Just in' };
}

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [sound, setSound] = useState(false);
  const [, setTick] = useState(0);

  const knownIds = useRef(new Set());
  const firstLoad = useRef(true);
  const token = localStorage.getItem('token');

  const beep = useCallback(() => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.42);
    } catch {
      /* browser ne audio rok diya — koi baat nahi */
    }
  }, []);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders');
        if (cancelled) return;

        const cooking = data.filter((o) => o.status === 'pending' || o.status === 'preparing');

        const fresh = cooking.filter((o) => !knownIds.current.has(o._id));
        if (!firstLoad.current && fresh.length > 0 && sound) beep();

        knownIds.current = new Set(cooking.map((o) => o._id));
        firstLoad.current = false;

        setOrders(cooking);
        setError('');
      } catch {
        if (!cancelled) setError('Lost connection to the kitchen feed.');
      }
    };

    fetchOrders();
    const poll = setInterval(fetchOrders, 10000);
    const ticker = setInterval(() => setTick((t) => t + 1), 15000);

    return () => {
      cancelled = true;
      clearInterval(poll);
      clearInterval(ticker);
    };
  }, [token, sound, beep]);

  const changeStatus = async (id, status) => {
    // Turant hata do, phir server ko batao — kitchen mein intezaar bura lagta hai
    setOrders((prev) => (status === 'served' ? prev.filter((o) => o._id !== id) : prev));
    try {
      await API.put(`/orders/${id}`, { status });
    } catch {
      setError('Could not update that order. Refreshing…');
    }
  };

  const goFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };

  if (!token) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-ground">
      <header className="sticky top-0 z-10 bg-ground/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-6 py-4">
          <Link
            to="/admin/dashboard"
            aria-label="Back to dashboard"
            className="pop-sm flex size-10 items-center justify-center rounded-2xl bg-raised"
          >
            <ArrowLeft size={18} strokeWidth={2.4} />
          </Link>

          <h1 className="font-display text-3xl font-extrabold">Kitchen</h1>

          <span className="rounded-full bg-raised-2 px-4 py-1.5 font-display text-base font-extrabold text-flame tabular-nums">
            {orders.length} cooking
          </span>

          <div className="ml-auto flex gap-2.5">
            <button
              onClick={() => setSound((s) => !s)}
              className="pop-sm flex items-center gap-2 rounded-2xl bg-raised px-4 py-2.5 text-sm font-bold"
            >
              {sound ? <Volume2 size={17} strokeWidth={2.4} /> : <VolumeX size={17} strokeWidth={2.4} />}
              {sound ? 'Sound on' : 'Sound off'}
            </button>
            <button
              onClick={goFullscreen}
              aria-label="Toggle fullscreen"
              className="pop-sm flex size-11 items-center justify-center rounded-2xl bg-raised"
            >
              <Maximize size={18} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-7">
        {error && (
          <div className="mb-5 rounded-2xl bg-raised-2 px-4 py-3 font-semibold text-berry">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <div
              className="mb-6 flex size-20 items-center justify-center rounded-3xl text-white"
              style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
            >
              <ChefHat size={34} strokeWidth={2.2} />
            </div>
            <h2 className="font-display text-4xl font-extrabold">All caught up</h2>
            <p className="mt-3 text-lg text-ink-dim">New orders land here the moment they come in.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {orders.map((order) => {
              const mins = minutesSince(order.createdAt);
              const heat = urgency(mins);

              return (
                <article
                  key={order._id}
                  className="pop-flat flex flex-col overflow-hidden rounded-3xl bg-raised"
                >
                  <div className={`flex items-center justify-between gap-3 px-5 py-3 ${heat.strip}`}>
                    <span className="font-display text-2xl font-extrabold">
                      Table {order.tableNumber}
                    </span>
                    <span className="font-display text-xl font-extrabold tabular-nums">
                      {mins} min
                    </span>
                  </div>

                  <div className="flex-1 px-5 py-4">
                    <p className="mb-3 text-sm font-bold text-ink-dim">{heat.label}</p>
                    <ul className="flex flex-col gap-2.5">
                      {order.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-ground font-display text-base font-extrabold tabular-nums">
                            {item.quantity}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-xl font-extrabold leading-tight">
                              {item.name}
                            </span>
                            {/* Size cook ke liye lazmi hai — iske baghair pata
                                nahi chalta Regular banani hai ya Large */}
                            {item.variantLabel && (
                              <span className="mt-1 inline-block rounded-lg bg-raised-2 px-2.5 py-0.5 text-sm font-extrabold text-flame">
                                {item.variantLabel}
                              </span>
                            )}

                            {/* Add-ons cook ke liye utne hi lazmi hain — yeh
                                na dikhein to ghalat khana table pe jata hai */}
                            {item.addons?.length > 0 && (
                              <ul className="mt-1.5 flex flex-col gap-0.5">
                                {item.addons.map((a, k) => (
                                  <li
                                    key={k}
                                    className="font-display text-base font-extrabold text-leaf"
                                  >
                                    + {a.label}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2.5 p-4 pt-0">
                    {order.status === 'pending' && (
                      <button
                        onClick={() => changeStatus(order._id, 'preparing')}
                        className="flex-1 rounded-2xl bg-ground py-3 font-bold transition-colors hover:bg-raised-2"
                      >
                        Start cooking
                      </button>
                    )}
                    <button
                      onClick={() => changeStatus(order._id, 'served')}
                      className="pop-sm flex-1 rounded-2xl bg-leaf py-3 font-bold text-white"
                    >
                      Ready
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
