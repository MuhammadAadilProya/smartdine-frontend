import { Minus, Plus, Trash2 } from 'lucide-react';

export default function QuantityStepper({ value, onChange, size = 'md', removable = true }) {
  const box = size === 'sm' ? 'size-7' : 'size-9';
  const icon = size === 'sm' ? 14 : 16;
  const atFloor = value <= 1;

  return (
    <div className="flex items-center gap-1 rounded-2xl bg-raised-2 p-1">
      <button
        onClick={() => onChange(value - 1)}
        aria-label={atFloor && removable ? 'Remove item' : 'Decrease quantity'}
        className={`${box} flex items-center justify-center rounded-xl transition-colors duration-150 hover:bg-white/70 ${
          atFloor && removable ? 'text-berry' : 'text-flame'
        }`}
      >
        {atFloor && removable ? (
          <Trash2 size={icon} strokeWidth={2.4} />
        ) : (
          <Minus size={icon} strokeWidth={2.8} />
        )}
      </button>

      <span key={value} className="animate-bump w-6 text-center text-sm font-extrabold tabular-nums">
        {value}
      </span>

      <button
        onClick={() => onChange(value + 1)}
        aria-label="Increase quantity"
        className={`${box} flex items-center justify-center rounded-xl bg-flame text-white transition-colors duration-150 hover:bg-flame-soft`}
      >
        <Plus size={icon} strokeWidth={2.8} />
      </button>
    </div>
  );
}
