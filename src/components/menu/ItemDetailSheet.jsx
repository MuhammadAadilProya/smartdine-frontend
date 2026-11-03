import { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import QuantityStepper from '../ui/QuantityStepper';
 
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
      <div className="relative h-56 border-b-2 border-ink sm:h-64">
        {item.image ? (
          <img src={item.image} alt="" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center bg-raised-2 text-ink-faint">
            <UtensilsCrossed size={32} />
          </div>
        )}
      </div>
 
      <div className="px-6 pb-8 pt-6">
        {item.category?.name && (
          <span className="mb-3 inline-block rounded-lg border-2 border-ink bg-raised-2 px-2.5 py-1 text-xs font-bold uppercase tracking-wide">
            {item.category.name}
          </span>
        )}
 
        <h2 className="font-display text-4xl font-extrabold">{item.name}</h2>
 
        <span className="mt-4 inline-block -rotate-2 rounded-xl border-2 border-ink bg-honey px-3 py-1.5 font-display text-xl font-extrabold tabular-nums">
          Rs {item.price}
        </span>
 
        {item.description && (
          <p className="mt-5 text-[15px] leading-relaxed text-ink-dim">{item.description}</p>
        )}
      </div>
    </Sheet>
  );
}
 