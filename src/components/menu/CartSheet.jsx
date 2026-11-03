import { useState } from 'react';
import { AlertCircle, UtensilsCrossed } from 'lucide-react';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import QuantityStepper from '../ui/QuantityStepper';
import { useCart } from '../../context/CartContext';
 
export default function CartSheet({ open, onClose, onPlaceOrder, placing, tableCount = 10 }) {
  const { lines, total, setQuantity } = useCart();
  const [tableNumber, setTableNumber] = useState('');
  const [error, setError] = useState('');
 
  const submit = () => {
    if (!tableNumber) {
      setError('Pick your table so we know where to bring this.');
      return;
    }
    setError('');
    onPlaceOrder(Number(tableNumber));
  };
 
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your order"
      footer={
        <>
          <div className="mb-4 flex items-center justify-between">
            <span className="font-display text-xl font-extrabold">Total</span>
            <span className="-rotate-1 rounded-xl border-2 border-ink bg-honey px-3 py-1.5 font-display text-2xl font-extrabold tabular-nums">
              Rs {total}
            </span>
          </div>
          <Button size="lg" full onClick={submit} disabled={placing || lines.length === 0}>
            {placing ? 'Placing your order…' : 'Place order'}
          </Button>
        </>
      }
    >
      <div className="space-y-3 px-6 pb-6">
        {lines.map((line) => (
          <div
            key={line.menuItem}
            className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-ground p-3"
          >
            {line.image ? (
              <img
                src={line.image}
                alt=""
                className="size-14 shrink-0 rounded-xl border-2 border-ink object-cover"
              />
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-raised-2 text-ink-faint">
                <UtensilsCrossed size={18} />
              </div>
            )}
 
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{line.name}</p>
              <p className="text-sm font-medium text-ink-dim tabular-nums">
                Rs {line.price * line.quantity}
              </p>
            </div>
 
            <QuantityStepper
              size="sm"
              value={line.quantity}
              onChange={(q) => setQuantity(line.menuItem, q)}
            />
          </div>
        ))}
      </div>
 
      <div className="border-t-2 border-ink bg-ground px-6 py-6">
        <p className="mb-3 font-display text-xl font-extrabold">Which table are you at?</p>
 
        <div className="grid grid-cols-5 gap-2.5">
          {Array.from({ length: tableCount }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => {
                setTableNumber(String(n));
                setError('');
              }}
              className={`pop-sm h-12 rounded-xl border-2 border-ink font-display text-lg font-extrabold tabular-nums ${
                String(n) === tableNumber ? 'bg-leaf text-white' : 'bg-raised text-ink'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
 
        {error && (
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-flame">
            <AlertCircle size={16} strokeWidth={2.5} className="shrink-0" />
            {error}
          </p>
        )}
      </div>
    </Sheet>
  );
}