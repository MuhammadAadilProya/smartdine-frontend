import { useCallback, useEffect, useMemo, useState } from 'react';
import { SearchX, UtensilsCrossed, WifiOff, Moon, Timer } from 'lucide-react';
import API from '../../api/axios';
import { CartProvider, useCart } from '../../context/CartContext';
import { ToastProvider, useToast } from '../../context/ToastContext';
import Header from '../../components/layout/Header';
import SidebarNav from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import CategoryRail from '../../components/menu/CategoryRail';
import MenuItemCard from '../../components/menu/MenuItemCard';
import FeaturedDish from '../../components/menu/FeaturedDish';
import ItemDetailSheet from '../../components/menu/ItemDetailSheet';
import CartSheet from '../../components/menu/CartSheet';
import CartBar from '../../components/menu/CartBar';
import OrderTracker from '../../components/menu/OrderTracker';
import { MenuSkeleton, CategorySkeleton, StateMessage } from '../../components/ui/States';
import { cartKey, labelFor } from '../../utils/menu';

const FALLBACK = {
  name: 'SmartDine',
  tagline: "Order whenever you're ready — we'll bring it over.",
  logo: '',
  address: '',
  phone: '',
  hoursDays: '',
  hoursTime: '',
  totalTables: 10,
  isOpen: true,
};

const ORDER_KEY = 'smartdine.lastOrder';
const TABLE_KEY = 'smartdine.lastTable';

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
  const [navOpen, setNavOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  const [trackedId, setTrackedId] = useState(() => localStorage.getItem(ORDER_KEY) ?? null);
  const [trackedTable, setTrackedTable] = useState(() => localStorage.getItem(TABLE_KEY) ?? null);
  const [trackerOpen, setTrackerOpen] = useState(false);

  const { lines, totalQuantityOf, add, setQuantity, clear } = useCart();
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

  // Special sirf tab jab customer browse kar raha ho — search ya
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
        item.name.toLowerCase().includes(q) || (item.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, query, featured]);

  /**
   * "Everything" pe dishes category ke hisaab se bant jati hain — page
   * tarteeb wala lagta hai aur customer ko pata rehta hai kahan hai.
   * Search ya ek category ke andar flat grid hi theek hai.
   */
  const sections = useMemo(() => {
    if (searching || activeCategory !== 'all') return null;

    return categories
      .map((c) => ({
        id: c._id,
        name: c.name,
        items: visibleItems.filter((i) => i.category?._id === c._id),
      }))
      .filter((s) => s.items.length > 0);
  }, [categories, visibleItems, searching, activeCategory]);

  const handleAdd = (item, quantity = 1, variant = null, addons = []) => {
    add(item, quantity, variant, addons);
    toast(`${labelFor(item.name, variant?.label)} added`);
  };

  // Card ka stepper sirf un items pe hota hai jinke variants nahi
  const handleCardQuantity = (menuItemId, quantity) =>
    setQuantity(cartKey(menuItemId, '', []), quantity);

  const openCategory = (id) => {
    setActiveCategory(id);
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const placeOrder = async (tableNumber) => {
    setPlacing(true);
    try {
      const { data } = await API.post('/orders', {
        tableNumber,
        items: lines.map(({ menuItem, variantLabel, addons, quantity }) => ({
          menuItem,
          variantLabel,
          // Sirf naam ja rahe hain — price server database se uthata hai,
          // taake koi price badal kar na bheje
          addonLabels: (addons ?? []).map((a) => a.label),
          quantity,
        })),
      });

      localStorage.setItem(ORDER_KEY, data._id);
      localStorage.setItem(TABLE_KEY, String(data.tableNumber));
      setTrackedId(data._id);
      setTrackedTable(String(data.tableNumber));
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
    localStorage.removeItem(TABLE_KEY);
    setTrackedId(null);
    setTrackedTable(null);
    setTrackerOpen(false);
  }, []);

  if (trackerOpen && trackedId) {
    return (
      <OrderTracker
        orderId={trackedId}
        restaurantName={restaurant.name}
        onBack={() => setTrackerOpen(false)}
        onFinished={finishTracking}
      />
    );
  }

  const closed = !restaurant.isOpen;

  const navProps = {
    categories,
    counts,
    active: activeCategory,
    onSelect: openCategory,
    onOpenCart: () => {
      setCartOpen(true);
      setNavOpen(false);
    },
    closed,
    trackedId,
    onTrack: () => {
      setTrackerOpen(true);
      setNavOpen(false);
    },
    restaurant,
  };

  const grid = (list) => (
    <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {list.map((item, i) => (
        <MenuItemCard
          key={item._id}
          item={item}
          index={i}
          quantity={totalQuantityOf(item._id)}
          onAdd={handleAdd}
          onChangeQuantity={handleCardQuantity}
          onOpen={setDetailItem}
        />
      ))}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        restaurant={restaurant}
        query={query}
        onQuery={setQuery}
        onOpenNav={() => setNavOpen(true)}
        activeTable={trackedTable}
      />

      <div className="mx-auto flex w-full max-w-[1920px] flex-1 gap-6 px-4 sm:px-6 xl:gap-8 2xl:px-10">
        {/*
          Desktop — sidebar header se footer tak ek hi satah.

          self-start nahi lagaya, isliye yeh poori row ki oonchai le leti hai
          aur neeche footer se ja milti hai. Rang header aur footer wala hi
          (bg-raised) hai, to teeno ek hi panel lagte hain.

          Andar ka div chipka hua hai — scroll karo to nav nazar mein rehti hai.
        */}
        <aside className="hidden w-64 shrink-0 lg:block xl:w-72">
          {/* h-full se panel poori row jitna lamba ho jata hai, to neeche
              footer se ja milta hai — upar header se mila hua hai hi.
              Koi gol kona nahi, saaya nahi — sirf daayein ek baareek lakeer,
              jaisi header aur footer wali hai */}
          <div className="h-full border-r border-line bg-raised">
            {/* Andar ka hissa chipka — scroll karo to nav nazar mein rehti hai */}
            <div className="sticky top-[70px] max-h-[calc(100vh-70px)] overflow-y-auto">
              <SidebarNav {...navProps} />
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-28 pt-5 lg:pb-10">
          {trackedId && (
            <button
              onClick={() => setTrackerOpen(true)}
              className="pop mb-5 flex w-full items-center gap-3 rounded-3xl px-5 py-4 text-left text-white"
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
            <div className="pop-flat mb-5 flex items-start gap-3 rounded-3xl bg-raised-2 px-5 py-4">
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

          {!loading && featured && (
            <div className="mb-6">
              <FeaturedDish item={featured} onAdd={handleAdd} onOpen={setDetailItem} />
            </div>
          )}

          {/* Special na ho to page achanak shuru na ho */}
          {!loading && !featured && !searching && (
            <div className="mb-6">
              <p className="text-sm font-semibold text-ink-dim">{greetingFor(new Date())}</p>
              <h1 className="mt-1 font-display text-3xl font-extrabold">{restaurant.tagline}</h1>
            </div>
          )}

          {/* Phone pe categories ki patti — wahan sidebar nahi hoti */}
          <div className="sticky top-[122px] z-20 -mx-4 bg-ground/95 px-4 py-3 backdrop-blur md:top-[70px] lg:hidden">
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

          <div className="pt-4">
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
                body={
                  query ? `Nothing here matches "${query}".` : 'This category is empty right now.'
                }
                actionLabel="Show everything"
                onAction={() => {
                  setQuery('');
                  setActiveCategory('all');
                }}
              />
            ) : sections ? (
              <div className="flex flex-col gap-9">
                {sections.map((s) => (
                  <section key={s.id}>
                    <div className="mb-3.5 flex items-baseline gap-2.5">
                      <h2 className="font-display text-2xl font-extrabold">{s.name}</h2>
                      <span className="text-sm font-semibold text-ink-faint">
                        {s.items.length} {s.items.length === 1 ? 'dish' : 'dishes'}
                      </span>
                    </div>
                    {grid(s.items)}
                  </section>
                ))}
              </div>
            ) : (
              grid(visibleItems)
            )}
          </div>
        </main>
      </div>

      <Footer restaurant={restaurant} />

      {/* Phone ka nav drawer */}
      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 bg-ink/45"
          />
          <div className="animate-slide-in absolute inset-y-0 left-0 w-72 max-w-[82%] overflow-y-auto bg-raised">
            <SidebarNav {...navProps} onClose={() => setNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Phone pe neeche wali patti — desktop pe sidebar ka cart kaafi hai */}
      <div className="lg:hidden">
        <CartBar onOpen={() => setCartOpen(true)} />
      </div>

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
