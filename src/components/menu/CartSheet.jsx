import { useState } from 'react';
import { AlertCircle, Flame, Moon } from 'lucide-react';
import Sheet from '../ui/Sheet';
import Button from '../ui/Button';
import QuantityStepper from '../ui/QuantityStepper';
import DishTile from './DishTile';
import { useCart } from '../../context/CartContext';

export default function CartSheet({
  open,
  onClose,
  onPlaceOrder,
  placing,
  tableCount = 10,
  closed = false,
}) {
  const { lines, total, totalCalories, caloriesComplete, setQuantity } = useCart();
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

  const tables = Array.from({ length: Math.max(1, Number(tableCount) || 10) }, (_, i) => i + 1);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your order"
      footer={
        <>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <span className="block font-display text-lg font-extrabold">Total</span>

              {/* Kisi line ki calories missing hon to "~" — total adhoora hai */}
              {totalCalories > 0 && (
                <span className="mt-0.5 flex items-center gap-1 text-[13px] font-bold text-ink-faint tabular-nums">
                  <Flame size={12} strokeWidth={2.8} className="text-flame/70" />
                  {caloriesComplete ? '' : '~'}
                  {totalCalories.toLocaleString()} kcal
                </span>
              )}
            </div>

            <span className="font-display text-2xl font-extrabold text-flame tabular-nums">
              Rs {total}
            </span>
          </div>

          <Button size="lg" full onClick={submit} disabled={placing || closed || lines.length === 0}>
            {closed ? 'Kitchen is closed' : placing ? 'Placing your order…' : 'Place order'}
          </Button>
        </>
      }
    >
      {closed && (
        <div className="mx-6 mb-5 flex items-start gap-3 rounded-2xl bg-raised-2 px-4 py-3">
          <Moon size={18} strokeWidth={2.4} className="mt-0.5 shrink-0 text-flame" />
          <p className="text-sm font-semibold text-ink-dim">
            Ordering is paused until the kitchen opens. Your picks stay saved.
          </p>
        </div>
      )}

      <div className="space-y-3 px-6 pb-6">
        {lines.map((line) => {
          const kcal = Number(line.calories);
          const showKcal = Number.isFinite(kcal);

          return (
            <div key={line.key} className="flex items-center gap-3 rounded-2xl bg-ground p-3">
              <DishTile src={line.image} className="size-14 shrink-0" iconSize={22} rounded="rounded-xl" />

              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{line.name}</p>

                {/* Size ke baghair customer ko pata nahi chalta usne kya mangwaya */}
                {line.variantLabel && (
                  <p className="text-xs font-bold text-flame">{line.variantLabel}</p>
                )}

                {/* Customer ko dikhna chahiye usne kya jora */}
                {line.addons?.length > 0 && (
                  <p className="text-xs text-ink-faint">
                    {line.addons.map((a) => a.label).join(' · ')}
                  </p>
                )}

                <p className="text-sm font-semibold text-ink-dim tabular-nums">
                  Rs {line.price * line.quantity}
                  {showKcal && (
                    <span className="font-bold text-ink-faint"> · {kcal * line.quantity} kcal</span>
                  )}
                </p>
              </div>

              <QuantityStepper
                size="sm"
                value={line.quantity}
                onChange={(q) => setQuantity(line.key, q)}
              />
            </div>
          );
        })}
      </div>

      <div className="bg-ground px-6 py-6">
        <p className="mb-3 font-display text-lg font-extrabold">Which table are you at?</p>

        <div className="grid grid-cols-5 gap-2.5">
          {tables.map((n) => (
            <button
              key={n}
              onClick={() => {
                setTableNumber(String(n));
                setError('');
              }}
              className={`h-12 rounded-2xl font-display text-lg font-extrabold tabular-nums transition-colors ${
                String(n) === tableNumber
                  ? 'bg-leaf text-white'
                  : 'pop-sm bg-raised text-ink-dim hover:text-ink'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-berry">
            <AlertCircle size={16} strokeWidth={2.4} className="shrink-0" />
            {error}
          </p>
        )}
      </div>
    </Sheet>
  );
}
