import { Minus, Plus, Trash2 } from 'lucide-react';
 
export default function QuantityStepper({ value, onChange, size = 'md', removable = true }) {
  const box = size === 'sm' ? 'size-7' : 'size-9';
  const icon = size === 'sm' ? 14 : 16;
  const atFloor = value <= 1;
 
  return (
    <div className="flex items-center gap-1 rounded-xl border-2 border-ink bg-raised p-1">
      <button
        onClick={() => onChange(value - 1)}
        aria-label={atFloor && removable ? 'Remove item' : 'Decrease quantity'}
        className={`${box} flex items-center justify-center rounded-lg transition-colors duration-150 hover:bg-raised-2 active:scale-90 ${
          atFloor && removable ? 'text-flame' : 'text-ink'
        }`}
      >
        {atFloor && removable ? (
          <Trash2 size={icon} strokeWidth={2.5} />
        ) : (
          <Minus size={icon} strokeWidth={3} />
        )}
      </button>
 
      <span key={value} className="animate-bump w-6 text-center text-sm font-bold tabular-nums">
        {value}
      </span>
 
      <button
        onClick={() => onChange(value + 1)}
        aria-label="Increase quantity"
        className={`${box} flex items-center justify-center rounded-lg bg-flame text-white transition-transform duration-150 hover:bg-flame-soft active:scale-90`}
      >
        <Plus size={icon} strokeWidth={3} />
      </button>
    </div>
  );
}
 