import { useEffect, useState } from 'react';
import { TrendingUp, ReceiptText, Coins, BarChart3 } from 'lucide-react';
import API from '../../api/axios';

const RANGES = [
  { days: 7, label: 'Last 7 days' },
  { days: 30, label: 'Last 30 days' },
];

const rupees = (n) => n.toLocaleString();

const dayLabel = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });

const hourLabel = (h) => {
  if (h === 0) return '12am';
  if (h === 12) return '12pm';
  return h < 12 ? `${h}am` : `${h - 12}pm`;
};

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

/* Din ke hisaab se revenue — har bar pe uski value */
function DailyChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const dense = data.length > 10;

  return (
    <div className="flex h-56 items-end gap-1.5">
      {data.map((d) => {
        const pct = (d.revenue / max) * 100;
        return (
          <div key={d.date} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            {!dense && d.revenue > 0 && (
              <span className="text-[11px] font-bold tabular-nums">{rupees(d.revenue)}</span>
            )}
            <div
              title={`${d.date} · Rs ${rupees(d.revenue)} · ${d.orders} orders`}
              className="w-full rounded-t-lg bg-flame"
              style={{ height: `${Math.max(pct, d.revenue > 0 ? 3 : 1)}%` }}
            />
            <span className="w-full truncate text-center text-[11px] font-semibold text-ink-dim">
              {dense ? d.date.slice(8) : dayLabel(d.date)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* 24 ghante — busiest hour alag rang mein aur neeche likha hua */
function HourChart({ data }) {
  const max = Math.max(1, ...data.map((h) => h.orders));
  const peak = data.reduce((best, h) => (h.orders > best.orders ? h : best), data[0]);

  return (
    <>
      <div className="flex h-40 items-end gap-1">
        {data.map((h) => {
          const pct = (h.orders / max) * 100;
          const isPeak = h.orders > 0 && h.hour === peak.hour;
          return (
            <div
              key={h.hour}
              title={`${hourLabel(h.hour)} · ${h.orders} orders`}
              className={`min-w-0 flex-1 rounded-t-md ${isPeak ? 'bg-flame' : 'bg-honey'}`}
              style={{ height: `${Math.max(pct, h.orders > 0 ? 4 : 2)}%` }}
            />
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[11px] font-semibold text-ink-dim">
        {[0, 6, 12, 18, 23].map((h) => (
          <span key={h}>{hourLabel(h)}</span>
        ))}
      </div>

      {peak?.orders > 0 && (
        <p className="mt-3 text-sm text-ink-dim">
          Busiest hour: <strong className="text-ink">{hourLabel(peak.hour)}</strong> · {peak.orders}{' '}
          {peak.orders === 1 ? 'order' : 'orders'}
        </p>
      )}
    </>
  );
}

function RankedBars({ rows, valueOf, suffix }) {
  const max = Math.max(1, ...rows.map(valueOf));

  return (
    <ol className="flex flex-col gap-3.5">
      {rows.map((row) => (
        <li key={row.name}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-sm font-bold">{row.name}</span>
            <span className="shrink-0 text-[13px] font-semibold text-ink-dim tabular-nums">
              {suffix === 'rs' ? `Rs ${rupees(valueOf(row))}` : `${valueOf(row)} sold`}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ground">
            <div
              className="h-full rounded-full bg-flame"
              style={{ width: `${(valueOf(row) / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="pop-flat min-w-0 rounded-3xl bg-raised p-6">
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      {subtitle ? <p className="mb-5 mt-1 text-sm text-ink-dim">{subtitle}</p> : <div className="mb-5" />}
      {children}
    </section>
  );
}

export default function Analytics() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/analytics?days=${days}`);
        if (!cancelled) {
          setData(res.data);
          setError('');
        }
      } catch {
        if (!cancelled) setError('Could not load your analytics.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAnalytics();
    return () => {
      cancelled = true;
    };
  }, [days]);

  const empty = data && data.totals.orders === 0;

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Analytics</h1>
        <p className="mt-2 text-ink-dim">How your menu is actually selling.</p>
      </div>

      <div className="mb-7 flex gap-2.5">
        {RANGES.map((r) => (
          <button
            key={r.days}
            onClick={() => setDays(r.days)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
              days === r.days ? 'bg-flame text-white' : 'pop-sm bg-raised text-ink-dim hover:text-ink'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-36 rounded-3xl" />
            ))}
          </div>
          <div className="skeleton h-80 rounded-3xl" />
        </div>
      ) : empty ? (
        <div className="pop-flat flex flex-col items-center rounded-3xl bg-raised px-6 py-16 text-center">
          <div
            className="mb-5 flex size-14 items-center justify-center rounded-2xl text-white"
            style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
          >
            <BarChart3 size={24} strokeWidth={2.2} />
          </div>
          <h3 className="font-display text-2xl font-extrabold">No sales to chart yet</h3>
          <p className="mt-2 max-w-sm text-ink-dim">
            Once customers start ordering, your revenue, busiest hours and best sellers show up here.
          </p>
        </div>
      ) : (
        data && (
          <div className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <StatTile
                icon={Coins}
                label="Revenue, all time"
                value={`Rs ${rupees(data.totals.revenue)}`}
                note="Before tax"
                tone="amber"
              />
              <StatTile
                icon={ReceiptText}
                label="Orders, all time"
                value={data.totals.orders}
                note="Since you started"
              />
              <StatTile
                icon={TrendingUp}
                label="Average order"
                value={`Rs ${rupees(data.totals.avgOrder)}`}
                note="Per order"
              />
            </div>

            <Panel
              title="Revenue by day"
              subtitle={`Last ${data.days} days · hover a bar for the exact figure`}
            >
              <DailyChart data={data.revenueByDay} />
            </Panel>

            <div className="grid gap-5 xl:grid-cols-2">
              <Panel title="Best sellers" subtitle="By how many were sold, all time">
                {data.topItems.length === 0 ? (
                  <p className="text-ink-dim">Nothing sold yet.</p>
                ) : (
                  <RankedBars rows={data.topItems} valueOf={(r) => r.qty} suffix="qty" />
                )}
              </Panel>

              <Panel title="Revenue by category" subtitle="Where the money actually comes from">
                {data.byCategory.length === 0 ? (
                  <p className="text-ink-dim">No category data yet.</p>
                ) : (
                  <RankedBars rows={data.byCategory} valueOf={(r) => r.revenue} suffix="rs" />
                )}
              </Panel>
            </div>

            <Panel title="When you get busy" subtitle="Orders by hour of the day, all time">
              <HourChart data={data.byHour} />
            </Panel>
          </div>
        )
      )}
    </>
  );
}
