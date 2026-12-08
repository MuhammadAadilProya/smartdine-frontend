/**
 * Menu ka hisaab-kitaab ek jagah.
 *
 * Variants optional hain. Jin items ke paas nahi, woh bilkul pehle jaise
 * chalte hain — isi liye har function "variants na hon" wali soorat ko
 * pehle sambhalta hai.
 */

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
const isNum = (v) => Number.isFinite(Number(v));

/* ── Description → bullets ───────────────────────────── */

/**
 * Admin har line pe ek point likhta hai. HTML newline ko sirf ek space
 * samajhta hai, isliye khud tod kar list banani padti hai.
 *
 * Agar koi aadat se majboor "•" ya "-" laga de to hum hata dete hain,
 * warna do nishan dikhte hain.
 */
export function toBullets(description) {
  if (!description) return [];
  return String(description)
    .split('\n')
    .map((line) => line.trim().replace(/^[-•*·]\s*/, '').trim())
    .filter(Boolean);
}

/** Card pe sirf pehli line — teen bullets chhote card pe bhari lagti hain */
export function firstBullet(description) {
  return toBullets(description)[0] ?? '';
}

/* ── Variants ────────────────────────────────────────── */

export function variantsOf(item) {
  return Array.isArray(item?.variants) ? item.variants : [];
}

export function hasVariants(item) {
  return variantsOf(item).length > 0;
}

/** Jo pehle se chuna hua aaye. Admin ne koi na chuna to pehla. */
export function defaultVariant(item) {
  const list = variantsOf(item);
  if (list.length === 0) return null;
  return list.find((v) => v.isDefault) ?? list[0];
}

/** Poora item band, ya saare variants band */
export function isSoldOut(item) {
  if (!item?.available) return true;
  const list = variantsOf(item);
  return list.length > 0 && list.every((v) => !v.available);
}

/* ── Price aur nutrition ─────────────────────────────── */

/** { min, max } — barabar hon to ek hi price hai */
export function priceRange(item) {
  const list = variantsOf(item);
  if (list.length === 0) return { min: item?.price ?? 0, max: item?.price ?? 0 };
  const prices = list.map((v) => Number(v.price)).filter(Number.isFinite);
  if (prices.length === 0) return { min: item?.price ?? 0, max: item?.price ?? 0 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** { min, max } ya null jab kisi ki calories set na hon */
export function caloriesRange(item) {
  const list = variantsOf(item);

  if (list.length === 0) {
    return isNum(item?.calories)
      ? { min: Number(item.calories), max: Number(item.calories) }
      : null;
  }

  const values = list.map((v) => v.calories).filter(isNum).map(Number);
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
}

/**
 * Jo variant chuna hai uski nutrition. Variant mein set na ho to item ki
 * base values — taake admin ko har size pe sab kuch dobara na bharna pade.
 */
export function nutritionFor(item, variant) {
  const pick = (key) => {
    const fromVariant = variant ? num(variant[key]) : null;
    if (fromVariant !== null && Number.isFinite(fromVariant)) return fromVariant;
    const fromItem = num(item?.[key]);
    return Number.isFinite(fromItem) ? fromItem : null;
  };

  return {
    calories: pick('calories'),
    protein: pick('protein'),
    carbs: pick('carbs'),
    fat: pick('fat'),
  };
}

export function priceFor(item, variant) {
  if (variant && Number.isFinite(Number(variant.price))) return Number(variant.price);
  return Number(item?.price ?? 0);
}

/* ── Add-ons ─────────────────────────────────────────── */

export function addonsOf(item) {
  return Array.isArray(item?.addons) ? item.addons : [];
}

export function hasAddons(item) {
  return addonsOf(item).length > 0;
}

/** Chune hue add-ons ka price jor */
export function addonsPrice(addons) {
  return (addons ?? []).reduce((sum, a) => sum + (Number(a.price) || 0), 0);
}

/** Chune hue add-ons ki calories jor — jin ki set nahi, woh 0 */
export function addonsCalories(addons) {
  return (addons ?? []).reduce((sum, a) => sum + (Number(a.calories) || 0), 0);
}

/* ── Labels aur keys ─────────────────────────────────── */

/** "Zinger Burger (Large)" — kitchen aur receipt ke liye */
export function labelFor(name, variantLabel) {
  return variantLabel ? `${name} (${variantLabel})` : name;
}

/**
 * Cart line ki pehchaan.
 *
 * Ek hi item ke do sizes alag lines hain — aur cheese wala burger bina
 * cheese wale se bhi alag line hai. Labels sort karte hain taake
 * cheese+jalapeños aur jalapeños+cheese ek hi line ginein.
 */
export function cartKey(menuItemId, variantLabel = '', addonLabels = []) {
  const extras = [...addonLabels].sort().join('|');
  return `${menuItemId}::${variantLabel}::${extras}`;
}
