import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Phone pe bottom sheet, `sm` se upar centred dialog.
 * Page scroll lock karta hai, Escape aur backdrop pe band hota hai.
 */
export default function Sheet({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="animate-fade-in absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-sheet-up sm:animate-pop-in pop-flat-lg relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl bg-raised sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1.5 w-11 rounded-full bg-line" />
        </div>

        {title && (
          <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-5">
            <h2 className="font-display text-2xl font-extrabold">{title}</h2>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-raised-2 text-ink-dim transition-colors hover:text-ink"
            >
              <X size={17} strokeWidth={2.4} />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>

        {footer && <div className="bg-ground px-6 py-5">{footer}</div>}
      </div>
    </div>
  );
}
