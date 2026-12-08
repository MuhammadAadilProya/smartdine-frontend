import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  UtensilsCrossed,
  Star,
  Flame,
  X,
  Layers,
  PlusCircle,
} from 'lucide-react';
import API from '../../api/axios';
import Sheet from '../../components/ui/Sheet';
import Button from '../../components/ui/Button';
import { addonsOf, caloriesRange, priceRange, toBullets, variantsOf } from '../../utils/menu';

const BLANK = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  isFeatured: false,
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  variants: [],
  addons: [],
};

// Khaali input → null (set nahi kiya), warna number
const numOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

export default function MenuItems() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = async () => {
    try {
      const [itemsRes, catsRes] = await Promise.all([API.get('/menu'), API.get('/categories')]);
      setItems(itemsRes.data);
      setCategories(catsRes.data);
    } catch {
      setError('Could not load menu data.');
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const [itemsRes, catsRes] = await Promise.all([API.get('/menu'), API.get('/categories')]);
        if (!cancelled) {
          setItems(itemsRes.data);
          setCategories(catsRes.data);
        }
      } catch {
        if (!cancelled) setError('Could not load menu data.');
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const openNew = () => {
    setEditingId(null);
    setForm(BLANK);
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name ?? '',
      description: item.description ?? '',
      price: String(item.price ?? ''),
      category: item.category?._id ?? item.category ?? '',
      image: item.image ?? '',
      isFeatured: Boolean(item.isFeatured),
      // null ko '' banao warna input "null" likh deta hai
      calories: item.calories ?? '',
      protein: item.protein ?? '',
      carbs: item.carbs ?? '',
      fat: item.fat ?? '',
      variants: variantsOf(item).map((v) => ({
        label: v.label ?? '',
        price: v.price ?? '',
        calories: v.calories ?? '',
        protein: v.protein ?? '',
        carbs: v.carbs ?? '',
        fat: v.fat ?? '',
        available: v.available !== false,
        isDefault: Boolean(v.isDefault),
      })),
      addons: addonsOf(item).map((a) => ({
        label: a.label ?? '',
        price: a.price ?? 0,
        calories: a.calories ?? '',
        available: a.available !== false,
      })),
    });
    setFormError('');
    setSheetOpen(true);
  };

  /* ── Sizes ──────────────────────────────────────────── */

  // Nayi row base item ki values se bhar jati hai — admin sirf farq badalta hai
  const addVariant = () => {
    setForm((f) => ({
      ...f,
      variants: [
        ...f.variants,
        {
          label: '',
          price: f.price,
          calories: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fat: f.fat,
          available: true,
          isDefault: f.variants.length === 0,
        },
      ],
    }));
  };

  const updateVariant = (index, key, value) => {
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    }));
  };

  // Theek ek default — radio ki tarah
  const makeDefaultVariant = (index) => {
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, i) => ({ ...v, isDefault: i === index })),
    }));
  };

  const removeVariant = (index) => {
    setForm((f) => {
      const next = f.variants.filter((_, i) => i !== index);
      // Default hat gaya to pehli ko default bana do
      if (next.length > 0 && !next.some((v) => v.isDefault)) next[0].isDefault = true;
      return { ...f, variants: next };
    });
  };

  /* ── Add-ons ────────────────────────────────────────── */

  const addAddon = () => {
    setForm((f) => ({
      ...f,
      addons: [...f.addons, { label: '', price: '', calories: '', available: true }],
    }));
  };

  const updateAddon = (index, key, value) => {
    setForm((f) => ({
      ...f,
      addons: f.addons.map((a, i) => (i === index ? { ...a, [key]: value } : a)),
    }));
  };

  const removeAddon = (index) => {
    setForm((f) => ({ ...f, addons: f.addons.filter((_, i) => i !== index) }));
  };

  /* ── Photo ──────────────────────────────────────────── */

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    setFormError('');

    try {
      const { data } = await API.post('/menu/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, image: data.imageUrl }));
    } catch {
      setFormError('Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  /* ── Save ───────────────────────────────────────────── */

  const save = async () => {
    if (!form.name.trim() || !form.price || !form.category) {
      setFormError('Name, price and category are required.');
      return;
    }
    if (form.variants.some((v) => !String(v.label).trim() || v.price === '')) {
      setFormError('Every size needs a name and a price.');
      return;
    }
    if (form.addons.some((a) => !String(a.label).trim())) {
      setFormError('Every add-on needs a name.');
      return;
    }

    setFormError('');
    setSaving(true);

    const payload = {
      ...form,
      price: Number(form.price),
      calories: numOrNull(form.calories),
      protein: numOrNull(form.protein),
      carbs: numOrNull(form.carbs),
      fat: numOrNull(form.fat),
      variants: form.variants.map((v) => ({
        label: String(v.label).trim(),
        price: Number(v.price),
        calories: numOrNull(v.calories),
        protein: numOrNull(v.protein),
        carbs: numOrNull(v.carbs),
        fat: numOrNull(v.fat),
        available: v.available !== false,
        isDefault: Boolean(v.isDefault),
      })),
      addons: form.addons.map((a) => ({
        label: String(a.label).trim(),
        price: a.price === '' ? 0 : Number(a.price),
        calories: numOrNull(a.calories),
        available: a.available !== false,
      })),
    };

    try {
      if (editingId) {
        await API.put(`/menu/${editingId}`, payload);
      } else {
        await API.post('/menu', payload);
      }
      setSheetOpen(false);
      setForm(BLANK);
      setEditingId(null);
      loadData();
    } catch (err) {
      const data = err.response?.data;
      setFormError(
        data?.message || data?.errors?.[0]?.msg || 'Could not save the item.'
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id) => {
    try {
      await API.delete(`/menu/${id}`);
      loadData();
    } catch {
      setError('Could not delete item.');
    }
  };

  const toggleAvailable = async (item) => {
    try {
      await API.put(`/menu/${item._id}`, { available: !item.available });
      loadData();
    } catch {
      setError('Could not update item.');
    }
  };

  // Ek waqt mein ek hi special — naya set karo to purana hat jaye
  const makeFeatured = async (item) => {
    try {
      const current = items.find((i) => i.isFeatured && i._id !== item._id);
      if (current) await API.put(`/menu/${current._id}`, { isFeatured: false });
      await API.put(`/menu/${item._id}`, { isFeatured: !item.isFeatured });
      loadData();
    } catch {
      setError("Could not change tonight's special.");
    }
  };

  const field =
    'w-full rounded-2xl bg-ground px-4 py-3 font-medium outline-none placeholder:text-ink-faint';
  const smallField =
    'w-full rounded-xl bg-raised px-3 py-2.5 font-medium tabular-nums outline-none placeholder:text-ink-faint';

  const bulletPreview = toBullets(form.description);
  const missingCalories = items.filter(
    (i) => i.calories === null || i.calories === undefined
  ).length;

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Menu items</h1>
          <p className="mt-2 text-ink-dim">
            {items.length} {items.length === 1 ? 'dish' : 'dishes'} on your menu
            {missingCalories > 0 && (
              <span className="text-ink-faint"> · {missingCalories} without calories</span>
            )}
          </p>
        </div>
        <Button onClick={openNew} size="lg">
          <Plus size={18} strokeWidth={2.8} />
          Add item
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="pop-flat flex flex-col items-center rounded-3xl bg-raised px-6 py-14 text-center">
          <div
            className="mb-5 flex size-14 items-center justify-center rounded-2xl text-white"
            style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
          >
            <UtensilsCrossed size={24} strokeWidth={2.2} />
          </div>
          <h3 className="font-display text-2xl font-extrabold">No dishes yet</h3>
          <p className="mt-2 text-ink-dim">Add your first one — it shows up on the menu instantly.</p>
          <Button className="mt-6" variant="soft" onClick={openNew}>
            Add your first dish
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const sizes = variantsOf(item);
            const extras = addonsOf(item);
            const price = priceRange(item);
            const kcal = caloriesRange(item);

            return (
              <article
                key={item._id}
                className={`pop-flat flex gap-3 rounded-3xl bg-raised p-3 ${
                  item.available ? '' : 'opacity-60'
                }`}
              >
                {item.image ? (
                  <img src={item.image} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex size-20 shrink-0 items-center justify-center rounded-2xl"
                    style={{ background: 'linear-gradient(145deg,#FFE9D1,#EDB877)' }}
                  >
                    <UtensilsCrossed size={22} className="text-flame opacity-60" />
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-display text-base font-extrabold">{item.name}</h3>
                      <span className="shrink-0 font-display text-sm font-extrabold text-flame tabular-nums">
                        {price.min === price.max ? price.min : `${price.min}+`}
                      </span>
                    </div>

                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-ink-dim">
                      <span className="truncate">{item.category?.name ?? 'Uncategorised'}</span>
                      {kcal && (
                        <span className="flex shrink-0 items-center gap-0.5 font-semibold text-ink-faint tabular-nums">
                          <Flame size={11} strokeWidth={2.8} />
                          {kcal.min === kcal.max ? kcal.min : `${kcal.min}–${kcal.max}`}
                        </span>
                      )}
                    </p>

                    {sizes.length > 0 && (
                      <p className="mt-1 flex items-center gap-1 truncate text-[12px] font-bold text-flame">
                        <Layers size={11} strokeWidth={2.8} className="shrink-0" />
                        <span className="truncate">{sizes.map((v) => v.label).join(' · ')}</span>
                      </p>
                    )}

                    {extras.length > 0 && (
                      <p className="mt-0.5 flex items-center gap-1 text-[12px] font-semibold text-ink-faint">
                        <PlusCircle size={11} strokeWidth={2.8} className="shrink-0" />
                        {extras.length} {extras.length === 1 ? 'add-on' : 'add-ons'}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-1.5">
                    <button
                      onClick={() => makeFeatured(item)}
                      aria-label={item.isFeatured ? 'Remove as special' : "Make tonight's special"}
                      title={item.isFeatured ? "Tonight's special" : "Make tonight's special"}
                      className={`rounded-lg p-1.5 transition-colors ${
                        item.isFeatured
                          ? 'text-honey'
                          : 'text-ink-faint hover:bg-raised-2 hover:text-ink-dim'
                      }`}
                    >
                      <Star size={16} strokeWidth={2.4} className={item.isFeatured ? 'fill-honey' : ''} />
                    </button>

                    <button
                      onClick={() => toggleAvailable(item)}
                      className="rounded-lg bg-ground px-2.5 py-1 text-xs font-bold text-ink-dim transition-colors hover:text-ink"
                    >
                      {item.available ? 'Sold out' : 'Available'}
                    </button>

                    <button
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="ml-auto rounded-lg p-1.5 text-ink-dim transition-colors hover:bg-raised-2 hover:text-ink"
                    >
                      <Pencil size={16} strokeWidth={2.2} />
                    </button>
                    <button
                      onClick={() => deleteItem(item._id)}
                      aria-label={`Delete ${item.name}`}
                      className="rounded-lg p-1.5 text-ink-dim transition-colors hover:bg-raised-2 hover:text-berry"
                    >
                      <Trash2 size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingId ? 'Edit item' : 'New item'}
        footer={
          <Button size="lg" full onClick={save} disabled={saving || uploading}>
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add to menu'}
          </Button>
        }
      >
        <div className="space-y-4 px-6 pb-6">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-bold">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Cheese Burger"
              className={field}
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor="price" className="mb-1.5 block text-sm font-bold">
                Price
              </label>
              <input
                id="price"
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="500"
                className={field}
              />
            </div>
            <div className="flex-1">
              <label htmlFor="category" className="mb-1.5 block text-sm font-bold">
                Category
              </label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={field}
              >
                <option value="">Choose one</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ── Description ────────────────────────────────── */}
          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-bold">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder={'Char-grilled beef patty\nSmoked cheddar\nHouse sauce and pickles'}
              className={`${field} resize-none`}
            />
            <p className="mt-1.5 text-[13px] text-ink-dim">
              One point per line. Leave out bullet characters — the menu adds those. Skip
              quantities too: those belong in the size name.
            </p>

            {bulletPreview.length > 0 && (
              <div className="mt-3 rounded-2xl bg-ground p-3.5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-faint">
                  How customers will see it
                </p>
                <ul className="flex flex-col gap-1.5">
                  {bulletPreview.map((line, i) => (
                    <li key={i} className="flex gap-2 text-[13px] leading-snug text-ink-dim">
                      <span aria-hidden="true" className="font-extrabold text-honey">
                        •
                      </span>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* ── Nutrition ──────────────────────────────────── */}
          <div className="rounded-2xl bg-ground p-4">
            <div className="mb-3 flex items-start gap-2.5">
              <Flame size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-flame" />
              <span>
                <span className="block text-sm font-bold">Nutrition (per serving)</span>
                <span className="mt-0.5 block text-[13px] text-ink-dim">
                  Optional. Sizes below can override any of these.
                </span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['calories', 'Calories', '590'],
                ['protein', 'Protein (g)', '27'],
                ['carbs', 'Carbs (g)', '52'],
                ['fat', 'Fat (g)', '30'],
              ].map(([key, label, hint]) => (
                <div key={key}>
                  <label htmlFor={key} className="mb-1.5 block text-xs font-bold text-ink-dim">
                    {label}
                  </label>
                  <input
                    id={key}
                    type="number"
                    min="0"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={hint}
                    className={smallField}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* ── Sizes ──────────────────────────────────────── */}
          <div className="rounded-2xl bg-ground p-4">
            <div className="mb-3 flex items-start gap-2.5">
              <Layers size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-flame" />
              <span>
                <span className="block text-sm font-bold">Sizes</span>
                <span className="mt-0.5 block text-[13px] text-ink-dim">
                  Optional
                </span>
              </span>
            </div>

            {form.variants.length > 0 && (
              <div className="mb-3 flex flex-col gap-3">
                {form.variants.map((v, i) => (
                  <div key={i} className="rounded-2xl bg-raised p-3.5">
                    <div className="flex gap-2.5">
                      <input
                        type="text"
                        value={v.label}
                        onChange={(e) => updateVariant(i, 'label', e.target.value)}
                        placeholder="Large"
                        aria-label={`Size ${i + 1} name`}
                        className="min-w-0 flex-1 rounded-xl bg-ground px-3 py-2.5 font-bold outline-none placeholder:font-medium placeholder:text-ink-faint"
                      />
                      <input
                        type="number"
                        min="0"
                        value={v.price}
                        onChange={(e) => updateVariant(i, 'price', e.target.value)}
                        placeholder="850"
                        aria-label={`Size ${i + 1} price`}
                        className="w-24 rounded-xl bg-ground px-3 py-2.5 font-bold tabular-nums outline-none placeholder:font-medium placeholder:text-ink-faint"
                      />
                      <button
                        onClick={() => removeVariant(i)}
                        aria-label={`Remove size ${i + 1}`}
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-ink-faint transition-colors hover:bg-raised-2 hover:text-berry"
                      >
                        <X size={17} strokeWidth={2.6} />
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-4 gap-2">
                      {[
                        ['calories', 'kcal'],
                        ['protein', 'P (g)'],
                        ['carbs', 'C (g)'],
                        ['fat', 'F (g)'],
                      ].map(([key, label]) => (
                        <div key={key}>
                          <label className="mb-1 block text-[11px] font-bold text-ink-faint">
                            {label}
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={v[key]}
                            onChange={(e) => updateVariant(i, key, e.target.value)}
                            className="w-full rounded-lg bg-ground px-2.5 py-2 text-sm font-medium tabular-nums outline-none"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => makeDefaultVariant(i)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          v.isDefault
                            ? 'bg-flame text-white'
                            : 'bg-ground text-ink-dim hover:text-ink'
                        }`}
                      >
                        {v.isDefault ? 'Default' : 'Make default'}
                      </button>

                      <button
                        onClick={() => updateVariant(i, 'available', v.available === false)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          v.available === false
                            ? 'bg-berry text-white'
                            : 'bg-ground text-ink-dim hover:text-ink'
                        }`}
                      >
                        {v.available === false ? 'Sold out' : 'Available'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={addVariant}
              disabled={form.variants.length >= 10}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-raised py-3 text-sm font-bold text-flame transition-colors hover:bg-raised-2 disabled:opacity-50"
            >
              <Plus size={16} strokeWidth={2.8} />
              {form.variants.length === 0 ? 'Add a size' : 'Add another size'}
            </button>

          </div>

          {/* ── Add-ons ────────────────────────────────────── */}
          <div className="rounded-2xl bg-ground p-4">
            <div className="mb-3 flex items-start gap-2.5">
              <PlusCircle size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-flame" />
              <span>
                <span className="block text-sm font-bold">Add-ons</span>
                <span className="mt-0.5 block text-[13px] text-ink-dim">
                  Optional. Things a customer can add or leave out eg. extra cheese, no pickles.
                </span>
              </span>
            </div>

            {form.addons.length > 0 && (
              <div className="mb-3 flex flex-col gap-2.5">
                {form.addons.map((a, i) => (
                  <div key={i} className="rounded-2xl bg-raised p-3">
                    <div className="flex gap-2.5">
                      <input
                        type="text"
                        value={a.label}
                        onChange={(e) => updateAddon(i, 'label', e.target.value)}
                        placeholder="Extra cheese"
                        aria-label={`Add-on ${i + 1} name`}
                        className="min-w-0 flex-1 rounded-xl bg-ground px-3 py-2.5 font-bold outline-none placeholder:font-medium placeholder:text-ink-faint"
                      />
                      <button
                        onClick={() => removeAddon(i)}
                        aria-label={`Remove add-on ${i + 1}`}
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-ink-faint transition-colors hover:bg-raised-2 hover:text-berry"
                      >
                        <X size={17} strokeWidth={2.6} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-end gap-2">
                      <div className="flex-1">
                        <label className="mb-1 block text-[11px] font-bold text-ink-faint">
                          Price (0 = free)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={a.price}
                          onChange={(e) => updateAddon(i, 'price', e.target.value)}
                          placeholder="60"
                          className="w-full rounded-lg bg-ground px-2.5 py-2 text-sm font-medium tabular-nums outline-none"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="mb-1 block text-[11px] font-bold text-ink-faint">
                          kcal
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={a.calories}
                          onChange={(e) => updateAddon(i, 'calories', e.target.value)}
                          placeholder="90"
                          className="w-full rounded-lg bg-ground px-2.5 py-2 text-sm font-medium tabular-nums outline-none"
                        />
                      </div>
                      <button
                        onClick={() => updateAddon(i, 'available', a.available === false)}
                        className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                          a.available === false
                            ? 'bg-berry text-white'
                            : 'bg-ground text-ink-dim hover:text-ink'
                        }`}
                      >
                        {a.available === false ? 'Run out' : 'Available'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={addAddon}
              disabled={form.addons.length >= 15}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-raised py-3 text-sm font-bold text-flame transition-colors hover:bg-raised-2 disabled:opacity-50"
            >
              <Plus size={16} strokeWidth={2.8} />
              {form.addons.length === 0 ? 'Add an add-on' : 'Add another'}
            </button>

          </div>

          {/* ── Photo ──────────────────────────────────────── */}
          <div>
            <label htmlFor="image" className="mb-1.5 block text-sm font-bold">
              Photo
            </label>
            <div className="flex items-center gap-4">
              {form.image ? (
                <img src={form.image} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-20 shrink-0 items-center justify-center rounded-2xl"
                  style={{ background: 'linear-gradient(145deg,#FFE9D1,#EDB877)' }}
                >
                  <UtensilsCrossed size={22} className="text-flame opacity-60" />
                </div>
              )}
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="min-w-0 flex-1 text-sm text-ink-dim file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-raised-2 file:px-4 file:py-2 file:font-bold file:text-flame"
              />
            </div>
            {uploading && <p className="mt-2 text-sm text-ink-dim">Uploading…</p>}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-ground p-4">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="mt-0.5 size-5 shrink-0 accent-[#A44E13]"
            />
            <span>
              <span className="block text-sm font-bold">Show as tonight's special</span>
              <span className="mt-0.5 block text-[13px] text-ink-dim">
                Sits at the top of the customer menu in a big card. Only one dish at a time.
              </span>
            </span>
          </label>

          {formError && <p className="text-sm font-semibold text-berry">{formError}</p>}
        </div>
      </Sheet>
    </>
  );
}
