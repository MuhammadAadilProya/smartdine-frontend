import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Store,
  Clock,
  QrCode,
  MessageSquare,
  Receipt,
  Bot,
  ShieldCheck,
} from 'lucide-react';
import API from '../../api/axios';
import SectionCard from '../../components/admin/ui/SectionCard';
import SaveBar from '../../components/admin/ui/SaveBar';
import { Field, TextField, SelectField, Toggle } from '../../components/admin/ui/Field';

/**
 * Settings portal.
 *
 * Seven cards instead of one long form. The first four read and write
 * real fields on the restaurant document; the last three are marked
 * "Not wired yet" because the schema has nowhere to put them — see the
 * README for the fields each one needs.
 *
 * The page keeps one `draft` object and compares it against `saved`, so
 * the bar at the bottom can say how many fields have actually changed.
 */

const EMPTY = {
  name: '',
  tagline: '',
  logo: '',
  address: '',
  phone: '',
  hoursDays: '',
  hoursTime: '',
  totalTables: 10,
  isOpen: true,
  whatsappNumber: '',
};

/* The cards that can be jumped to from the rail on the left */
const SECTIONS = [
  { id: 'restaurant', label: 'Restaurant & branding', icon: Store },
  { id: 'hours', label: 'Operating hours', icon: Clock },
  { id: 'tables', label: 'Tables & QR codes', icon: QrCode },
  { id: 'alerts', label: 'WhatsApp alerts', icon: MessageSquare },
  { id: 'tax', label: 'Payment & tax', icon: Receipt, planned: true },
  { id: 'ai', label: 'AI waiter', icon: Bot, planned: true },
  { id: 'access', label: 'Staff & access', icon: ShieldCheck, planned: true },
];

/** express-validator answers with { errors: [{ msg }] }, not { message }. */
function readError(err) {
  const data = err?.response?.data;
  return data?.errors?.[0]?.msg || data?.message || 'Could not save your settings.';
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(EMPTY);
  const [draft, setDraft] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const [active, setActive] = useState('restaurant');

  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    (async () => {
      try {
        const { data } = await API.get('/restaurant');
        if (!mounted.current) return;
        const merged = { ...EMPTY, ...data };
        setSaved(merged);
        setDraft(merged);
      } catch (err) {
        if (mounted.current) setError(readError(err));
      } finally {
        if (mounted.current) setLoading(false);
      }
    })();
    return () => {
      mounted.current = false;
    };
  }, []);

  const set = useCallback((key, value) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSavedAt(null);
    setError(null);
  }, []);

  const dirtyKeys = useMemo(
    () => Object.keys(draft).filter((k) => String(draft[k] ?? '') !== String(saved[k] ?? '')),
    [draft, saved],
  );

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const { data } = await API.put('/restaurant', draft);
      const merged = { ...EMPTY, ...data };
      setSaved(merged);
      setDraft(merged);
      setSavedAt(Date.now());
    } catch (err) {
      setError(readError(err));
    } finally {
      setSaving(false);
    }
  };

  /* Highlight the rail entry whose card is in view */
  useEffect(() => {
    if (loading) return undefined;
    const spy = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen?.target?.id) setActive(seen.target.id);
      },
      { rootMargin: '-96px 0px -60% 0px', threshold: 0 },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) spy.observe(el);
    });
    return () => spy.disconnect();
  }, [loading]);

  if (loading) {
    return (
      <p className="py-20 text-center text-sm" style={{ color: 'var(--ad-faint)' }}>
        Loading settings…
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-6">
      {/* Section rail */}
      <nav className="hidden w-[220px] shrink-0 xl:block" aria-label="Settings sections">
        <ul className="sticky top-24 space-y-1">
          {SECTIONS.map(({ id, label, icon: Icon, planned }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-bold transition-colors ${
                  active === id ? 'text-[var(--ad-gold)]' : 'text-[var(--ad-muted)] hover:text-[var(--ad-text)]'
                }`}
                style={
                  active === id
                    ? { background: 'color-mix(in oklab, var(--ad-gold) 12%, transparent)' }
                    : undefined
                }
              >
                <Icon size={16} strokeWidth={2.1} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {planned && (
                  <span className="size-1.5 shrink-0 rounded-full" style={{ background: 'var(--ad-faint)' }} />
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0 flex-1 space-y-5" style={{ maxWidth: 880 }}>

        {/* ---------- Restaurant & branding ---------- */}
        <SectionCard
          id="restaurant"
          icon={Store}
          title="Restaurant & branding"
          description="What the customer sees in the menu header and footer."
          crown
        >
          <div className="flex flex-wrap gap-5">
            <Field label="Logo" className="w-[112px] shrink-0">
              {() => (
                <div
                  className="ad-raise flex size-[112px] items-center justify-center overflow-hidden"
                  aria-hidden={!draft.logo}
                >
                  {draft.logo ? (
                    <img src={draft.logo} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="px-2 text-center text-[11px] font-bold" style={{ color: 'var(--ad-faint)' }}>
                      No logo yet
                    </span>
                  )}
                </div>
              )}
            </Field>

            <div className="min-w-[280px] flex-1 space-y-4">
              <TextField
                label="Restaurant name"
                value={draft.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="SmartDine"
              />
              <TextField
                label="Tagline"
                value={draft.tagline}
                onChange={(e) => set('tagline', e.target.value)}
                placeholder="Order whenever you're ready — we'll bring it over."
                hint="Shown above the dishes. Leave it empty and the menu shows only the greeting."
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField
              label="Address"
              value={draft.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Johar Town, Lahore"
              hint="Becomes a Get directions link in the footer."
            />
            <TextField
              label="Phone"
              type="tel"
              value={draft.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="042 111 222 333"
              hint="Tap to call, on the customer's phone."
            />
          </div>
        </SectionCard>

        {/* ---------- Hours ---------- */}
        <SectionCard
          id="hours"
          icon={Clock}
          title="Operating hours"
          description="Leave both empty and the footer drops its Hours column altogether."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Days"
              value={draft.hoursDays}
              onChange={(e) => set('hoursDays', e.target.value)}
              placeholder="Monday – Sunday"
            />
            <TextField
              label="Hours"
              value={draft.hoursTime}
              onChange={(e) => set('hoursTime', e.target.value)}
              placeholder="12:00 PM – 2:00 AM"
            />
          </div>
        </SectionCard>

        {/* ---------- Tables & QR ---------- */}
        <SectionCard
          id="tables"
          icon={QrCode}
          title="Tables & QR codes"
          description="Each table gets a QR code of its own."
          actions={
            <a href="/admin/qr" className="ad-btn">
              Open generator
            </a>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Number of tables"
              type="number"
              min="1"
              max="200"
              value={draft.totalTables}
              onChange={(e) => set('totalTables', Number(e.target.value))}
            />
            <div className="self-end pb-1">
              <Toggle
                label="Open for orders"
                hint="Turn this off and customers can read the menu but not order."
                checked={Boolean(draft.isOpen)}
                onChange={(v) => set('isOpen', v)}
              />
            </div>
          </div>

          {/* Table matrix — a quick read of how many codes exist */}
          <div className="mt-5">
            <p className="ad-label">Table matrix</p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: Math.min(Number(draft.totalTables) || 0, 60) }, (_, i) => (
                <span
                  key={i}
                  className="ad-raise flex size-9 items-center justify-center text-[12px] font-bold"
                  style={{ color: 'var(--ad-muted)' }}
                >
                  {i + 1}
                </span>
              ))}
            </div>
            <p className="ad-hint">
              Update <strong>CLIENT_URL</strong> after deploying, or every code will point at
              localhost.
            </p>
          </div>
        </SectionCard>

        {/* ---------- WhatsApp ---------- */}
        <SectionCard
          id="alerts"
          icon={MessageSquare}
          title="WhatsApp alerts"
          description="Every new order sends an alert to this number."
        >
          <div className="flex flex-wrap items-end gap-3">
            <TextField
              className="min-w-[240px] flex-1"
              label="Counter number"
              type="tel"
              value={draft.whatsappNumber}
              onChange={(e) => set('whatsappNumber', e.target.value)}
              placeholder="923012564095"
              hint="With the country code, no plus sign."
            />
            <button type="button" className="ad-btn mb-6">
              Send a test
            </button>
          </div>

          <div className="ad-raise mt-4 px-4 py-3">
            <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ad-muted)' }}>
              <strong style={{ color: 'var(--ad-text)' }}>
                The customer&apos;s number never leaves the app.
              </strong>{' '}
              The alert carries the table, the items and the total, nothing else. Customers open
              their own receipt in their own WhatsApp.
            </p>
          </div>
        </SectionCard>

        {/* ---------- Planned ---------- */}
        <SectionCard
          id="tax"
          icon={Receipt}
          title="Payment & tax"
          description="Tax rate, service charge, currency and receipt footer."
          status="planned"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Tax rate (%)" placeholder="16" disabled />
            <TextField label="Service charge (%)" placeholder="5" disabled />
            <SelectField label="Currency" disabled>
              <option>PKR — Rs</option>
            </SelectField>
          </div>
          <p className="ad-hint">
            Orders currently store one <code>totalAmount</code> with no tax split. Adding these
            means four fields on the restaurant document and a change to how the order total is
            worked out — the README has both.
          </p>
        </SectionCard>

        <SectionCard
          id="ai"
          icon={Bot}
          title="AI waiter & group budget"
          description="Recommendation rules, budget thresholds, group meal parameters."
          status="planned"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Budget per head (Rs)" placeholder="1200" disabled />
            <TextField label="Suggestions per reply" placeholder="3" disabled />
          </div>
          <p className="ad-hint">
            This is Phase 2 work. Build the assistant first — the settings for it are a day&apos;s
            work once there is something to configure.
          </p>
        </SectionCard>

        <SectionCard
          id="access"
          icon={ShieldCheck}
          title="Staff & access"
          description="Roles, permissions and API integration toggles."
          status="planned"
        >
          <p className="text-[13px]" style={{ color: 'var(--ad-muted)' }}>
            Your user model has no <code>role</code> field yet, so every account is a full
            administrator. Roles need the field, a check in the auth middleware, and a staff list
            screen before this card can do anything.
          </p>
        </SectionCard>

        <SaveBar
          dirtyCount={dirtyKeys.length}
          saving={saving}
          savedAt={savedAt}
          error={error}
          onSave={save}
          onReset={() => {
            setDraft(saved);
            setError(null);
          }}
        />
      </div>
    </div>
  );
}
