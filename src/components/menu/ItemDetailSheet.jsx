import { useEffect, useState } from 'react';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import QuantityStepper from '../ui/QuantityStepper';
import DishTile from './DishTile';
import { NutritionStrip } from './Nutrition';

export default function ItemDetailSheet({ item, open, onClose, onAdd }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) setQuantity(1);
  }, [open, item?._id]);

  if (!item) return null;

  const lineTotal = item.price * quantity;
  const hasCalories = item.calories !== null && item.calories !== undefined;
  const lineCalories = hasCalories ? Number(item.calories) * quantity : null;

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
            onClick={() => {
              onAdd(item, quantity);
              onClose();
            }}
          >
            Add · Rs {lineTotal}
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
          Rs {item.price}
        </p>

        {item.description && (
          <p className="mt-4 text-[15px] leading-relaxed text-ink-dim">{item.description}</p>
        )}

        <NutritionStrip
          calories={item.calories}
          protein={item.protein}
          carbs={item.carbs}
          fat={item.fat}
        />

        {/* 2 se zyada mangwa rahe ho to total kcal — quantity badalte hi update hota hai */}
        {lineCalories !== null && quantity > 1 && (
          <p className="mt-3 text-[13px] font-semibold text-ink-dim tabular-nums">
            {quantity} × {Number(item.calories)} = {lineCalories} kcal
          </p>
        )}
      </div>
    </Sheet>
  );
}
