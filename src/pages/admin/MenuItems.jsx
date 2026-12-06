import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, UtensilsCrossed, Star } from 'lucide-react';
import API from '../../api/axios';
import Sheet from '../../components/ui/Sheet';
import Button from '../../components/ui/Button';

const BLANK = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  isFeatured: false,
};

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
    });
    setFormError('');
    setSheetOpen(true);
  };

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

  const save = async () => {
    if (!form.name.trim() || !form.price || !form.category) {
      setFormError('Name, price and category are required.');
      return;
    }
    setFormError('');
    setSaving(true);

    const payload = { ...form, price: Number(form.price) };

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
      setFormError(err.response?.data?.message || 'Could not save the item.');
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

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Menu items</h1>
          <p className="mt-2 text-ink-dim">
            {items.length} {items.length === 1 ? 'dish' : 'dishes'} on your menu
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
          {items.map((item) => (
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
                      {item.price}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[13px] text-ink-dim">
                    {item.category?.name ?? 'Uncategorised'}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <button
                    onClick={() => makeFeatured(item)}
                    aria-label={
                      item.isFeatured ? 'Remove as special' : "Make tonight's special"
                    }
                    title={item.isFeatured ? "Tonight's special" : "Make tonight's special"}
                    className={`rounded-lg p-1.5 transition-colors ${
                      item.isFeatured
                        ? 'text-honey'
                        : 'text-ink-faint hover:bg-raised-2 hover:text-ink-dim'
                    }`}
                  >
                    <Star
                      size={16}
                      strokeWidth={2.4}
                      className={item.isFeatured ? 'fill-honey' : ''}
                    />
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
          ))}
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

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-bold">
              Description
            </label>
            <textarea
              id="description"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Juicy beef patty with smoked cheddar"
              className={`${field} resize-none`}
            />
          </div>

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
