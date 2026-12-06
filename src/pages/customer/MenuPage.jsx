import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X, SearchX, UtensilsCrossed, WifiOff, Moon, Timer } from 'lucide-react';
import API from '../../api/axios';
import { CartProvider, useCart } from '../../context/CartContext';
import { ToastProvider, useToast } from '../../context/ToastContext';
import CategoryRail from '../../components/menu/CategoryRail';
import MenuItemCard from '../../components/menu/MenuItemCard';
import FeaturedDish from '../../components/menu/FeaturedDish';
import ItemDetailSheet from '../../components/menu/ItemDetailSheet';
import CartSheet from '../../components/menu/CartSheet';
import CartBar from '../../components/menu/CartBar';
import OrderTracker from '../../components/menu/OrderTracker';
import { MenuSkeleton, CategorySkeleton, StateMessage } from '../../components/ui/States';

const FALLBACK = {
  name: 'SmartDine',
  tagline: "Order whenever you're ready — we'll bring it over.",
  logo: '',
  totalTables: 10,
  isOpen: true,
};

const ORDER_KEY = 'smartdine.lastOrder';

function greetingFor(date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [restaurant, setRestaurant] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const [detailItem, setDetailItem] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  const [trackedId, setTrackedId] = useState(() => localStorage.getItem(ORDER_KEY) ?? null);
  const [trackerOpen, setTrackerOpen] = useState(false);

  const { lines, quantityOf, add, setQuantity, clear } = useCart();
  const toast = useToast();

  const loadMenu = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [itemsRes, catsRes, restRes] = await Promise.all([
        API.get('/menu'),
        API.get('/categories'),
        API.get('/restaurant'),
      ]);
      setItems(itemsRes.data);
      setCategories(catsRes.data);
      setRestaurant({ ...FALLBACK, ...restRes.data });
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        const [itemsRes, catsRes, restRes] = await Promise.all([
          API.get('/menu'),
          API.get('/categories'),
          API.get('/restaurant'),
        ]);
        if (!cancelled) {
          setItems(itemsRes.data);
          setCategories(catsRes.data);
          setRestaurant({ ...FALLBACK, ...restRes.data });
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const map = { all: items.length };
    for (const item of items) {
      const id = item.category?._id;
      if (id) map[id] = (map[id] ?? 0) + 1;
    }
    return map;
  }, [items]);

  const searching = query.trim().length > 0;

  // Special sirf tab dikhao jab customer browse kar raha ho — search ya
  // kisi category ke andar nahi
  const featured = useMemo(() => {
    if (searching || activeCategory !== 'all') return null;
    return items.find((i) => i.isFeatured) ?? null;
  }, [items, searching, activeCategory]);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (featured && item._id === featured._id) return false; // upar hero mein hai
      const inCategory = activeCategory === 'all' || item.category?._id === activeCategory;
      if (!inCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, query, featured]);

  const handleAdd = (item, quantity = 1) => {
    add(item, quantity);
    toast(`${item.name} added`);
  };

  const placeOrder = async (tableNumber) => {
    setPlacing(true);
    try {
      const { data } = await API.post('/orders', {
        tableNumber,
        items: lines.map(({ menuItem, name, price, quantity }) => ({
          menuItem,
          name,
          price,
          quantity,
        })),
      });

      localStorage.setItem(ORDER_KEY, data._id);
      setTrackedId(data._id);
      setTrackerOpen(true);
      setCartOpen(false);
      clear();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not place your order. Try again.', 'error');
    } finally {
      setPlacing(false);
    }
  };

  const finishTracking = useCallback(() => {
    localStorage.removeItem(ORDER_KEY);
    setTrackedId(null);
    setTrackerOpen(false);
  }, []);

  if (trackerOpen && trackedId) {
    return (
      <OrderTracker
        orderId={trackedId}
        onBack={() => setTrackerOpen(false)}
        onFinished={finishTracking}
      />
    );
  }

  const closed = !restaurant.isOpen;
  const greeting = greetingFor(new Date());

  return (
    <div className="min-h-screen pb-32">
      {/* ── Welcome ──────────────────────────────────────────── */}
      <header className="mx-auto max-w-6xl px-4 sm:px-6 pb-6 pt-10 sm:pt-14">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink-dim">{greeting}</p>
            <h1 className="mt-1.5 font-display text-4xl font-extrabold break-words sm:text-5xl">
              {restaurant.name}
            </h1>
            <p className="mt-2.5 max-w-md leading-relaxed text-ink-dim">{restaurant.tagline}</p>
          </div>

          {restaurant.logo ? (
            <img
              src={restaurant.logo}
              alt=""
              className="pop-flat size-14 shrink-0 rounded-2xl object-cover sm:size-16"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white sm:size-16"
              style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
            >
              {restaurant.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {trackedId && (
          <button
            onClick={() => setTrackerOpen(true)}
            className="pop mt-6 flex w-full items-center gap-3 rounded-3xl px-5 py-4 text-left text-white"
            style={{ background: 'linear-gradient(135deg,#7A3F18,#4E2910)' }}
          >
            <Timer size={20} strokeWidth={2.4} className="shrink-0 text-honey" />
            <span className="flex-1">
              <span className="block font-display text-lg font-extrabold">
                Your order is on its way
              </span>
              <span className="block text-sm opacity-90">Tap to see where it's got to</span>
            </span>
          </button>
        )}

        {closed && (
          <div className="pop-flat mt-6 flex items-start gap-3 rounded-3xl bg-raised-2 px-5 py-4">
            <Moon size={20} strokeWidth={2.4} className="mt-0.5 shrink-0 text-flame" />
            <div>
              <p className="font-display text-lg font-extrabold">The kitchen is closed</p>
              <p className="text-sm text-ink-dim">
                Have a look around — ordering opens again when we do
                {restaurant.phone ? `. Call ${restaurant.phone} if you need us.` : '.'}
              </p>
            </div>
          </div>
        )}

        <div className="relative mt-6">
          <Search
            size={18}
            strokeWidth={2.4}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What are you craving?"
            aria-label="Search the menu"
            className="pop-flat h-13 w-full rounded-2xl bg-raised pl-12 pr-11 text-[15px] font-medium outline-none placeholder:text-ink-faint"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-dim hover:bg-raised-2"
            >
              <X size={17} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </header>

      {/* ── Tonight's special ────────────────────────────────── */}
      {!loading && featured && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-2">
          <FeaturedDish item={featured} onAdd={handleAdd} onOpen={setDetailItem} />
        </div>
      )}

      {/* ── Category rail ────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-ground/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3">
          {loading ? (
            <CategorySkeleton />
          ) : (
            <CategoryRail
              categories={categories}
              active={activeCategory}
              onSelect={setActiveCategory}
              counts={counts}
            />
          )}
        </div>
      </div>

      {/* ── Dishes ───────────────────────────────────────────── */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
        {loading ? (
          <MenuSkeleton />
        ) : loadError ? (
          <StateMessage
            icon={WifiOff}
            title="Menu didn't load"
            body="Check your connection and try again."
            actionLabel="Try again"
            onAction={loadMenu}
          />
        ) : items.length === 0 ? (
          <StateMessage
            icon={UtensilsCrossed}
            title="Nothing on the menu yet"
            body="This restaurant hasn't added any dishes. Check back in a bit."
          />
        ) : visibleItems.length === 0 ? (
          <StateMessage
            icon={SearchX}
            title="No matches"
            body={query ? `Nothing here matches "${query}".` : 'This category is empty right now.'}
            actionLabel="Show everything"
            onAction={() => {
              setQuery('');
              setActiveCategory('all');
            }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
            {visibleItems.map((item, i) => (
              <MenuItemCard
                key={item._id}
                item={item}
                index={i}
                quantity={quantityOf(item._id)}
                onAdd={handleAdd}
                onChangeQuantity={setQuantity}
                onOpen={setDetailItem}
              />
            ))}
          </div>
        )}
      </main>

      <CartBar onOpen={() => setCartOpen(true)} />

      <ItemDetailSheet
        item={detailItem}
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        onAdd={handleAdd}
      />

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onPlaceOrder={placeOrder}
        placing={placing}
        tableCount={restaurant.totalTables}
        closed={closed}
      />
    </div>
  );
}

export default function MenuPage() {
  return (
    <ToastProvider>
      <CartProvider>
        <Menu />
      </CartProvider>
    </ToastProvider>
  );
}