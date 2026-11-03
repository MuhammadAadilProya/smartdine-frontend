/* Each category keeps its own colour, so the rail reads as a row of
   distinct things rather than one highlighted pill in a grey row. */
const COLOURS = ['bg-flame text-white', 'bg-honey text-ink', 'bg-leaf text-white', 'bg-berry text-white', 'bg-sky text-white'];
 
export default function CategoryRail({ categories, active, onSelect, counts }) {
  const tabs = [{ _id: 'all', name: 'Everything' }, ...categories];
 
  return (
    <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-1 pb-2 pt-1">
      {tabs.map((cat, i) => {
        const selected = active === cat._id;
        const count = counts?.[cat._id];
        const colour = COLOURS[i % COLOURS.length];
 
        return (
          <button
            key={cat._id}
            onClick={() => onSelect(cat._id)}
            aria-pressed={selected}
            className={`pop-sm flex shrink-0 items-center gap-2 rounded-xl border-2 border-ink px-4 py-2.5 text-sm font-bold ${
              selected ? colour : 'bg-raised text-ink'
            }`}
          >
            {cat.name}
            {count != null && (
              <span
                className={`rounded-md px-1.5 text-xs tabular-nums ${
                  selected ? 'bg-ink/20' : 'bg-raised-2'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}