import { useEffect, useState } from 'react';
import { Trash2, Tags } from 'lucide-react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [error, setError] = useState('');

  const loadCategories = async () => {
    try {
      const { data } = await API.get('/categories');
      setCategories(data);
    } catch {
      setError('Could not load categories.');
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      try {
        const { data } = await API.get('/categories');
        if (!cancelled) setCategories(data);
      } catch {
        if (!cancelled) setError('Could not load categories.');
      }
    };

    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  const addCategory = async () => {
    if (!newCategory.trim()) return;
    setError('');
    try {
      await API.post('/categories', { name: newCategory });
      setNewCategory('');
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add category.');
    }
  };

  const deleteCategory = async (id) => {
    try {
      await API.delete(`/categories/${id}`);
      loadCategories();
    } catch {
      setError('Could not delete category.');
    }
  };

  return (
    <>
      <div className="mb-7">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Categories</h1>
        <p className="mt-2 text-ink-dim">These become the filter tabs on your customer menu.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      <div className="mb-8 flex flex-wrap gap-3">
        <input
          type="text"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCategory()}
          placeholder="Burgers, Drinks, Desserts…"
          className="pop-flat h-12 min-w-0 flex-1 rounded-2xl bg-raised px-4 font-medium outline-none placeholder:text-ink-faint"
        />
        <Button size="lg" onClick={addCategory}>
          Add category
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="pop-flat flex flex-col items-center rounded-3xl bg-raised px-6 py-14 text-center">
          <div
            className="mb-5 flex size-14 items-center justify-center rounded-2xl text-white"
            style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
          >
            <Tags size={24} strokeWidth={2.2} />
          </div>
          <h3 className="font-display text-2xl font-extrabold">No categories yet</h3>
          <p className="mt-2 text-ink-dim">Add your first one above — Burgers is a good start.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="pop-flat flex items-center justify-between gap-3 rounded-2xl bg-raised px-5 py-4"
            >
              <span className="truncate font-bold">{cat.name}</span>
              <button
                onClick={() => deleteCategory(cat._id)}
                aria-label={`Delete ${cat.name}`}
                className="shrink-0 rounded-xl p-2 text-ink-dim transition-colors hover:bg-ground hover:text-berry"
              >
                <Trash2 size={17} strokeWidth={2.2} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
