export default function CategoryRail({ categories, active, onSelect, counts }) {
  const tabs = [{ _id: 'all', name: 'Everything' }, ...categories];

  return (
    <div className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 py-1">
      {tabs.map((cat) => {
        const selected = active === cat._id;
        const count = counts?.[cat._id];

        return (
          <button
            key={cat._id}
            onClick={() => onSelect(cat._id)}
            aria-pressed={selected}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors duration-200 ${
              selected ? 'bg-flame text-white' : 'pop-sm bg-raised text-ink-dim hover:text-ink'
            }`}
          >
            {cat.name}
            {count != null && (
              <span className={`text-xs tabular-nums ${selected ? 'text-white/70' : 'text-ink-faint'}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
