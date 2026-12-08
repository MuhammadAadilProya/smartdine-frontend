/* eslint-disable react-refresh/only-export-components */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addonsCalories, addonsPrice, cartKey, nutritionFor, priceFor } from '../utils/menu';

const CartContext = createContext(null);

const STORAGE_KEY = 'smartdine.cart';

function readStoredCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    // Purani cart mein key nahi thi — bana do, warna lines gum ho jayengi
    return Array.isArray(parsed)
      ? parsed.map((l) => ({
          ...l,
          addons: Array.isArray(l.addons) ? l.addons : [],
          key:
            l.key ??
            cartKey(l.menuItem, l.variantLabel ?? '', (l.addons ?? []).map((a) => a.label)),
        }))
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(readStoredCart);

  // Survive a refresh — a customer who reloads mid-order keeps their picks
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage can be unavailable in private mode — cart just won't persist */
    }
  }, [lines]);

  /**
   * Ek hi item ke do sizes do alag lines hain. Isliye line ki pehchaan
   * sirf id se nahi — id + variant se hoti hai.
   */
  const add = useCallback((item, quantity = 1, variant = null, addons = []) => {
    const variantLabel = variant?.label ?? '';
    const picked = addons ?? [];
    const key = cartKey(item._id, variantLabel, picked.map((a) => a.label));
    const { calories } = nutritionFor(item, variant);

    // Ek unit ki poori keemat aur calories — size aur add-ons mila kar
    const unitPrice = priceFor(item, variant) + addonsPrice(picked);
    const unitCalories =
      calories === null ? null : calories + addonsCalories(picked);

    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + quantity } : l));
      }
      return [
        ...prev,
        {
          key,
          menuItem: item._id,
          variantLabel,
          addons: picked.map((a) => ({ label: a.label, price: Number(a.price) || 0 })),
          name: item.name,
          price: unitPrice,
          image: item.image,
          calories: unitCalories, // sirf display ke liye — order server se banta hai
          quantity,
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, quantity } : l))
    );
  }, []);

  const remove = useCallback((key) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

    // Jin lines pe calories set nahi, woh 0 ginti hain
    const totalCalories = lines.reduce(
      (sum, l) => sum + (Number(l.calories) || 0) * l.quantity,
      0
    );
    // Koi line adhoori ho to total pe "~" lagta hai
    const caloriesComplete = lines.every((l) => Number.isFinite(Number(l.calories)));

    /** Ek khaas variant ki quantity */
    const quantityOf = (menuItemId, variantLabel = '') =>
      lines.find((l) => l.key === cartKey(menuItemId, variantLabel))?.quantity ?? 0;

    /** Item ki kul quantity, saare sizes mila kar */
    const totalQuantityOf = (menuItemId) =>
      lines.filter((l) => l.menuItem === menuItemId).reduce((sum, l) => sum + l.quantity, 0);

    return {
      lines,
      count,
      total,
      totalCalories,
      caloriesComplete,
      quantityOf,
      totalQuantityOf,
      add,
      setQuantity,
      remove,
      clear,
    };
  }, [lines, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside a CartProvider');
  return ctx;
}
