import { useEffect, useState } from 'react';
import { Store, Check, MessageCircle, ShieldAlert } from 'lucide-react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';

const BLANK = {
  name: '',
  tagline: '',
  logo: '',
  address: '',
  phone: '',
  whatsappNumber: '',
  hoursDays: '',
  hoursTime: '',
  totalTables: 10,
  isOpen: true,
};

export default function Settings() {
  const [form, setForm] = useState(BLANK);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchSettings = async () => {
      try {
        // /restaurant/admin — public wala route whatsappNumber nahi deta
        const { data } = await API.get('/restaurant/admin');
        if (!cancelled) {
          setForm({
            name: data.name ?? '',
            tagline: data.tagline ?? '',
            logo: data.logo ?? '',
            address: data.address ?? '',
            phone: data.phone ?? '',
            whatsappNumber: data.whatsappNumber ?? '',
            hoursDays: data.hoursDays ?? '',
            hoursTime: data.hoursTime ?? '',
            totalTables: data.totalTables ?? 10,
            isOpen: data.isOpen ?? true,
          });
        }
      } catch {
        if (!cancelled) setError('Could not load your settings.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    setError('');

    try {
      const { data } = await API.post('/menu/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set('logo', data.imageUrl);
    } catch {
      setError('Logo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!form.name.trim()) {
      setError('Restaurant name cannot be empty.');
      return;
    }
    setError('');
    setSaving(true);

    try {
      await API.put('/restaurant', { ...form, totalTables: Number(form.totalTables) });
      setSaved(true);
    } catch (err) {
      // express-validator { errors: [...] } bhejta hai, { message } nahi —
      // dono soorat sambhal lo warna asal wajah chhup jati hai
      const data = err.response?.data;
      setError(
        data?.message ||
          data?.errors?.[0]?.msg ||
          `Could not save your settings (status ${err.response?.status ?? 'no response'}).`
      );
    } finally {
      setSaving(false);
    }
  };

  const field =
    'w-full rounded-2xl bg-ground px-4 py-3 font-medium outline-none placeholder:text-ink-faint';

  if (loading) {
    return (
      <>
        <h1 className="mb-7 font-display text-4xl font-extrabold sm:text-5xl">Settings</h1>
        <div className="skeleton h-96 max-w-2xl rounded-3xl" />
      </>
    );
  }

  return (
    <>
      <div className="mb-7">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Settings</h1>
        <p className="mt-2 max-w-lg text-ink-dim">
          These show up on the menu your customers see when they scan the QR code.
        </p>
      </div>

      {error && (
        <div className="mb-6 max-w-2xl rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      <div className="pop-flat max-w-2xl space-y-5 rounded-3xl bg-raised p-6">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-bold">
            Restaurant name
          </label>
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="SmartDine"
            className={field}
          />
        </div>

        <div>
          <label htmlFor="tagline" className="mb-1.5 block text-sm font-bold">
            Tagline
          </label>
          <input
            id="tagline"
            type="text"
            value={form.tagline}
            onChange={(e) => set('tagline', e.target.value)}
            placeholder="Order whenever you're ready…"
            className={field}
          />
          <p className="mt-1.5 text-[13px] text-ink-dim">Sits under your name on the menu.</p>
        </div>

        <div>
          <label htmlFor="logo" className="mb-1.5 block text-sm font-bold">
            Logo
          </label>
          <div className="flex items-center gap-4">
            {form.logo ? (
              <img src={form.logo} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
            ) : (
              <div
                aria-hidden="true"
                className="flex size-20 shrink-0 items-center justify-center rounded-2xl"
                style={{ background: 'linear-gradient(145deg,#FFE9D1,#EDB877)' }}
              >
                <Store size={22} className="text-flame opacity-60" />
              </div>
            )}
            <input
              id="logo"
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="min-w-0 flex-1 text-sm text-ink-dim file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-raised-2 file:px-4 file:py-2 file:font-bold file:text-flame"
            />
          </div>
          {uploading && <p className="mt-2 text-sm text-ink-dim">Uploading…</p>}
        </div>

        <div className="border-t border-line pt-5">
          <label htmlFor="tables" className="mb-1.5 block text-sm font-bold">
            How many tables?
          </label>
          <input
            id="tables"
            type="number"
            min="1"
            max="200"
            value={form.totalTables}
            onChange={(e) => set('totalTables', e.target.value)}
            className={`${field} max-w-32`}
          />
          <p className="mt-1.5 text-[13px] text-ink-dim">
            Customers pick from this many buttons at checkout.
          </p>
        </div>

        <div>
          <span className="mb-2 block text-sm font-bold">Kitchen status</span>
          <div className="flex gap-2.5">
            <button
              onClick={() => set('isOpen', true)}
              aria-pressed={form.isOpen}
              className={`flex-1 rounded-2xl py-3 font-bold transition-colors ${
                form.isOpen ? 'bg-leaf text-white' : 'bg-ground text-ink-dim hover:text-ink'
              }`}
            >
              Open
            </button>
            <button
              onClick={() => set('isOpen', false)}
              aria-pressed={!form.isOpen}
              className={`flex-1 rounded-2xl py-3 font-bold transition-colors ${
                !form.isOpen ? 'bg-flame text-white' : 'bg-ground text-ink-dim hover:text-ink'
              }`}
            >
              Closed
            </button>
          </div>
          <p className="mt-1.5 text-[13px] text-ink-dim">
            When closed, customers can still browse but cannot place an order.
          </p>
        </div>

        {/* ── WhatsApp alerts ──────────────────────────── */}
        <div className="border-t border-line pt-5">
          <label
            htmlFor="whatsappNumber"
            className="mb-1.5 flex items-center gap-2 text-sm font-bold"
          >
            <MessageCircle size={16} strokeWidth={2.6} className="text-flame" />
            WhatsApp alerts
          </label>
          <input
            id="whatsappNumber"
            type="tel"
            value={form.whatsappNumber}
            onChange={(e) => set('whatsappNumber', e.target.value)}
            placeholder="+92 300 1234567"
            className={field}
          />
          <p className="mt-1.5 text-[13px] text-ink-dim">
            Every new order pings this number. Leave it empty to turn alerts off.
          </p>

          <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-ground p-3.5">
            <ShieldAlert size={17} strokeWidth={2.4} className="mt-0.5 shrink-0 text-flame" />
            <p className="text-[13px] leading-snug text-ink-dim">
              Use a number the restaurant owns — the counter phone or the manager&apos;s business
              line. Not a waiter&apos;s personal number.
            </p>
          </div>
        </div>

        <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor="hoursDays" className="mb-1.5 block text-sm font-bold">
              Days open
            </label>
            <input
              id="hoursDays"
              type="text"
              value={form.hoursDays}
              onChange={(e) => set('hoursDays', e.target.value)}
              placeholder="Mon–Sun"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="hoursTime" className="mb-1.5 block text-sm font-bold">
              Hours
            </label>
            <input
              id="hoursTime"
              type="text"
              value={form.hoursTime}
              onChange={(e) => set('hoursTime', e.target.value)}
              placeholder="12 PM – 11 PM"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="address" className="mb-1.5 block text-sm font-bold">
              Address
            </label>
            <input
              id="address"
              type="text"
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Main Boulevard, Lahore"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-bold">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="0300 1234567"
              className={field}
            />
          </div>
        </div>

        <p className="text-[13px] text-ink-dim">
          These four show in the footer of your menu. Leave any of them empty and that column is
          left out.
        </p>

        <div className="flex items-center gap-4 pt-1">
          <Button size="lg" onClick={save} disabled={saving || uploading}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm font-bold text-leaf">
              <Check size={16} strokeWidth={3} />
              Saved
            </span>
          )}
        </div>
      </div>
    </>
  );
}
