import Button from './Button';
 
export function MenuSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="pop-flat flex overflow-hidden rounded-3xl border-2 border-ink bg-raised"
        >
          <div className="skeleton h-36 w-32 shrink-0 sm:w-36" />
          <div className="flex-1 space-y-3 p-5">
            <div className="skeleton h-5 w-3/5 rounded-md" />
            <div className="skeleton h-3 w-full rounded-md" />
            <div className="skeleton h-3 w-4/5 rounded-md" />
            <div className="skeleton mt-5 h-8 w-24 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
 
export function CategorySkeleton() {
  return (
    <div className="flex gap-2.5">
      {[84, 110, 96, 78].map((w, i) => (
        <div key={i} className="skeleton h-11 rounded-xl" style={{ width: w }} />
      ))}
    </div>
  );
}
 
export function StateMessage({ icon: Icon, title, body, actionLabel, onAction }) {
  return (
    <div className="animate-rise-in flex flex-col items-center px-6 py-14 text-center">
      {Icon && (
        <div className="pop-flat mb-6 flex size-16 rotate-[-3deg] items-center justify-center rounded-2xl border-2 border-ink bg-honey">
          <Icon size={26} strokeWidth={2.5} />
        </div>
      )}
      <h3 className="font-display text-3xl font-extrabold">{title}</h3>
      {body && <p className="mt-2.5 max-w-sm leading-relaxed text-ink-dim">{body}</p>}
      {actionLabel && (
        <Button variant="secondary" className="mt-7" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
 