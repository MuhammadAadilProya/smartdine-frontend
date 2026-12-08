import Button from './Button';

/** Menu card skeletons — asli cards ke shape mein, taake load pe kuch kood na jaye */
export function MenuSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="pop-flat overflow-hidden rounded-3xl bg-raised">
          <div className="skeleton aspect-square w-full" />
          <div className="space-y-2.5 p-3.5">
            <div className="skeleton h-4 w-4/5 rounded-lg" />
            <div className="skeleton h-3 w-full rounded-lg" />
            <div className="skeleton mt-3 h-6 w-20 rounded-lg" />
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
        <div key={i} className="skeleton h-10 rounded-full" style={{ width: w }} />
      ))}
    </div>
  );
}

/** Empty, error aur no-results — teeno ke liye ek hi component */
export function StateMessage({ icon: Icon, title, body, actionLabel, onAction }) {
  return (
    <div className="animate-rise-in flex flex-col items-center px-6 py-14 text-center">
      {Icon && (
        <div
          className="pop-flat mb-6 flex size-16 items-center justify-center rounded-3xl text-white"
          style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
        >
          <Icon size={26} strokeWidth={2.2} />
        </div>
      )}
      <h3 className="font-display text-2xl font-extrabold">{title}</h3>
      {body && <p className="mt-2.5 max-w-sm leading-relaxed text-ink-dim">{body}</p>}
      {actionLabel && (
        <Button variant="soft" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
