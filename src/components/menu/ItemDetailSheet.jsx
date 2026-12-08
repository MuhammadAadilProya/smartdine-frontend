import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import QuantityStepper from '../ui/QuantityStepper';
import DishTile from './DishTile';
import { NutritionStrip } from './Nutrition';
import {
  addonsCalories,
  addonsOf,
  addonsPrice,
  defaultVariant,
  hasVariants,
  nutritionFor,
  priceFor,
  toBullets,
  variantsOf,
} from '../../utils/menu';

export default function ItemDetailSheet({ item, open, onClose, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [variantLabel, setVariantLabel] = useState('');
  const [picked, setPicked] = useState([]); // chune hue add-ons ke labels

  const variants = useMemo(() => variantsOf(item), [item]);
  const addons = useMemo(() => addonsOf(item), [item]);
  const sized = variants.length > 0;

  // Sheet khulte hi reset — default size pehle se chuni hui, add-ons khaali
  useEffect(() => {
    if (!open) return;
    setQuantity(1);
    setVariantLabel(defaultVariant(item)?.label ?? '');
    setPicked([]);
  }, [open, item]);

  const variant = useMemo(
    () => variants.find((v) => v.label === variantLabel) ?? null,
    [variants, variantLabel]
  );

  const chosenAddons = useMemo(
    () => addons.filter((a) => picked.includes(a.label)),
    [addons, picked]
  );

  if (!item) return null;

  const togglePicked = (label) =>
    setPicked((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));

  // Ek unit ki poori keemat aur calories — size aur add-ons mila kar
  const unitPrice = priceFor(item, variant) + addonsPrice(chosenAddons);
  const lineTotal = unitPrice * quantity;

  const base = nutritionFor(item, variant);
  const extraCalories = addonsCalories(chosenAddons);
  const calories = base.calories === null ? null : base.calories + extraCalories;

  // Add-ons sirf calories rakhte hain, macros nahi. Jab koi calorie wala
  // add-on chuna ho to macros chhupa dete hain — warna kcal to barhi hui
  // dikhti aur protein purana, jo sach nahi.
  const showMacros = extraCalories === 0;

  const bullets = toBullets(item.description);

  const unavailable = sized ? !variant || !variant.available : !item.available;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      footer={
        <div className="flex items-center gap-3">
          <QuantityStepper
            value={quantity}
            onChange={(q) => setQuantity(Math.max(1, q))}
            removable={false}
          />
          <Button
            size="lg"
            className="flex-1"
            disabled={unavailable}
            onClick={() => {
              onAdd(item, quantity, variant, chosenAddons);
              onClose();
            }}
          >
            {unavailable ? 'Unavailable' : `Add · Rs ${lineTotal}`}
          </Button>
        </div>
      }
    >
      <DishTile src={item.image} className="h-56 w-full sm:h-64" iconSize={44} rounded="rounded-none" />

      <div className="px-6 pb-8 pt-6">
        {item.category?.name && (
          <span className="mb-3 inline-block rounded-full bg-raised-2 px-3 py-1 text-xs font-bold text-flame">
            {item.category.name}
          </span>
        )}

        <h2 className="font-display text-3xl font-extrabold">{item.name}</h2>

        <p className="mt-3 font-display text-xl font-extrabold text-flame tabular-nums">
          Rs {unitPrice}
        </p>

        {/* Har line ek point. HTML newline ko space samajhta hai, isliye
            khud tod kar list banate hain. */}
        {bullets.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {bullets.map((line, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-ink-dim">
                <span aria-hidden="true" className="font-extrabold text-honey">
                  •
                </span>
                {line}
              </li>
            ))}
          </ul>
        )}

        {/* ── Sizes ──────────────────────────────────── */}
        {sized && (
          <div className="mt-6">
            <p className="mb-2.5 text-sm font-bold">Choose a size</p>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((v) => {
                const on = v.label === variantLabel;
                const out = !v.available;

                return (
                  <button
                    key={v.label}
                    onClick={() => !out && setVariantLabel(v.label)}
                    disabled={out}
                    aria-pressed={on}
                    className={`min-w-24 flex-1 rounded-2xl px-4 py-3 text-center transition-colors ${
                      out
                        ? 'cursor-not-allowed bg-ground text-ink-faint opacity-60'
                        : on
                          ? 'bg-flame text-white'
                          : 'pop-sm bg-raised text-ink-dim hover:text-ink'
                    }`}
                  >
                    <span className="block text-[13px] font-extrabold">{v.label}</span>
                    <span className="mt-0.5 block text-[11px] font-bold tabular-nums opacity-80">
                      {out ? 'Sold out' : `Rs ${v.price}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Add-ons ────────────────────────────────── */}
        {addons.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-bold">Make it yours</p>
            <p className="mb-2.5 text-[13px] text-ink-dim">Optional</p>

            <div className="flex flex-col gap-2">
              {addons.map((a) => {
                const on = picked.includes(a.label);
                const out = a.available === false;

                return (
                  <button
                    key={a.label}
                    onClick={() => !out && togglePicked(a.label)}
                    disabled={out}
                    aria-pressed={on}
                    className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                      out
                        ? 'cursor-not-allowed bg-ground opacity-55'
                        : on
                          ? 'bg-raised-2'
                          : 'pop-sm bg-raised'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-5 shrink-0 items-center justify-center rounded-md ${
                        on ? 'bg-flame text-white' : 'bg-ground'
                      }`}
                    >
                      {on && <Check size={13} strokeWidth={3.2} />}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold">{a.label}</span>
                      {a.calories ? (
                        <span className="block text-[11px] text-ink-faint tabular-nums">
                          +{a.calories} kcal
                        </span>
                      ) : null}
                    </span>

                    <span
                      className={`shrink-0 text-[13px] font-extrabold tabular-nums ${
                        a.price ? 'text-flame' : 'text-leaf'
                      }`}
                    >
                      {out ? 'Run out' : a.price ? `+Rs ${a.price}` : 'Free'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <NutritionStrip
          calories={calories}
          protein={showMacros ? base.protein : null}
          carbs={showMacros ? base.carbs : null}
          fat={showMacros ? base.fat : null}
        />

        {/* Ek se zyada mangwa rahe ho to total kcal — quantity, size ya
            add-ons badalte hi update hota hai */}
        {calories !== null && quantity > 1 && (
          <p className="mt-3 text-[13px] font-semibold text-ink-dim tabular-nums">
            {quantity} × {calories} = {calories * quantity} kcal
          </p>
        )}
      </div>
    </Sheet>
  );
}
