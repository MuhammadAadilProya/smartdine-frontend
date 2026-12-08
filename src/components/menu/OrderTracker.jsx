import { useEffect, useState } from 'react';
import { Check, ReceiptText, Flame, HandPlatter, PartyPopper, MessageCircle } from 'lucide-react';
import API from '../../api/axios';
import Button from '../ui/Button';
import { receiptWhatsAppUrl } from '../../utils/receipt';
import { labelFor } from '../../utils/menu';

const STEPS = [
  { key: 'pending', label: 'Order placed', note: 'The kitchen has your order', icon: ReceiptText },
  { key: 'preparing', label: 'Being cooked', note: 'Your food is on the stove', icon: Flame },
  { key: 'served', label: 'At your table', note: 'Enjoy your meal', icon: HandPlatter },
];

const RANK = { pending: 0, preparing: 1, served: 2, completed: 2 };

export default function OrderTracker({ orderId, onBack, onFinished, restaurantName = 'SmartDine' }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;

    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/orders/${orderId}`);
        if (cancelled) return;
        setOrder(data);
        setError('');
        if (data.status === 'completed') onFinished?.();
      } catch {
        if (!cancelled) setError("We couldn't find that order.");
      }
    };

    fetchOrder();
    const poll = setInterval(fetchOrder, 10000);

    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, [orderId, onFinished]);

  const current = order ? (RANK[order.status] ?? 0) : 0;

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-md">
        <div className="animate-pop-in pop-flat-lg rounded-3xl bg-raised px-7 py-8">
          <div
            className="mb-6 flex size-14 items-center justify-center rounded-2xl text-white"
            style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
          >
            <PartyPopper size={26} strokeWidth={2.2} />
          </div>

          <h1 className="font-display text-3xl font-extrabold">Order placed</h1>
          <p className="mt-2 text-ink-dim">
            {order ? `Table ${order.tableNumber} · Rs ${order.totalPrice}` : 'Fetching your order…'}
          </p>

          {error && (
            <p className="mt-5 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
              {error}
            </p>
          )}

          <ol className="mt-8 flex flex-col">
            {STEPS.map((step, i) => {
              const done = i < current;
              const active = i === current;
              const Icon = step.icon;

              return (
                <li key={step.key} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex size-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                        done
                          ? 'bg-leaf text-white'
                          : active
                            ? 'bg-flame text-white'
                            : 'bg-raised-2 text-ink-faint'
                      }`}
                    >
                      {done ? <Check size={20} strokeWidth={3} /> : <Icon size={19} strokeWidth={2.4} />}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`my-1 w-1 flex-1 rounded-full ${done ? 'bg-leaf' : 'bg-line'}`} />
                    )}
                  </div>

                  <div className={`pb-7 ${active || done ? '' : 'opacity-50'}`}>
                    <p className="font-display text-lg font-extrabold">{step.label}</p>
                    <p className="mt-0.5 text-sm text-ink-dim">{step.note}</p>
                    {active && (
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-raised-2 px-3 py-1 text-xs font-bold text-flame">
                        <span className="size-1.5 animate-pulse rounded-full bg-flame" />
                        Happening now
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {order && (
            <div className="border-t border-line pt-5">
              <p className="mb-2.5 text-sm font-bold">What's coming</p>
              <ul className="flex flex-col gap-1.5 text-sm text-ink-dim">
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span>
                      {item.quantity} × {labelFor(item.name, item.variantLabel)}
                      {item.addons?.length > 0 && (
                        <span className="block text-xs text-ink-faint">
                          {item.addons.map((a) => a.label).join(' · ')}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 tabular-nums">Rs {item.price * item.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Customer apni receipt khud ko bhejta hai. Link mein koi number
              nahi — WhatsApp contact picker kholta hai. */}
          {order && (
            <a
              href={receiptWhatsAppUrl(order, restaurantName)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-raised-2 py-3.5 font-display font-extrabold text-flame transition-colors hover:bg-honey/55"
            >
              <MessageCircle size={19} strokeWidth={2.6} />
              Save my receipt
            </a>
          )}

          <Button size="lg" full className="mt-3" onClick={onBack}>
            Back to the menu
          </Button>
        </div>

        <p className="mt-5 text-center text-sm text-ink-dim">
          This updates on its own — keep the page open or come back any time.
        </p>
      </div>
    </div>
  );
}
