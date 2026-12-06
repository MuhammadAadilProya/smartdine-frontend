import { useEffect, useState } from 'react';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import QuantityStepper from '../ui/QuantityStepper';
import DishTile from './DishTile';

export default function ItemDetailSheet({ item, open, onClose, onAdd }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) setQuantity(1);
  }, [open, item?._id]);

  if (!item) return null;

  const lineTotal = item.price * quantity;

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
      </div>
    </Sheet>
  );
}
