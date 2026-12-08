import { AlertCircle, Check } from 'lucide-react';

/**
 * The bar pinned to the bottom of a long settings page.
 *
 * It tells you how many fields are unsaved before you press anything,
 * which is the part a plain Save button leaves out.
 */
export default function SaveBar({
  dirtyCount = 0,
  saving = false,
  savedAt = null,
  error = null,
  onSave,
  onReset,
}) {
  const clean = dirtyCount === 0;

  return (
    <div
      className="ad-glass sticky bottom-0 z-30 -mx-6 mt-6 flex flex-wrap items-center gap-3 border-t px-6 py-3.5"
      style={{ borderColor: 'var(--ad-line)' }}
    >
      <p className="min-w-[200px] flex-1 text-[13px]" style={{ color: 'var(--ad-muted)' }}>
        {error ? (
          <span className="flex items-center gap-2" style={{ color: 'var(--ad-berry)' }}>
            <AlertCircle size={15} strokeWidth={2.3} />
            {error}
          </span>
        ) : clean ? (
          savedAt ? (
            <span className="flex items-center gap-2" style={{ color: 'var(--ad-leaf)' }}>
              <Check size={15} strokeWidth={2.6} />
              Saved
            </span>
          ) : (
            'No changes yet'
          )
        ) : (
          `${dirtyCount} unsaved ${dirtyCount === 1 ? 'change' : 'changes'}`
        )}
      </p>

      <button
        type="button"
        onClick={onReset}
        disabled={clean || saving}
        className="ad-btn"
      >
        Discard
      </button>

      <button
        type="button"
        onClick={onSave}
        disabled={clean || saving}
        className="ad-btn ad-btn-primary px-6"
      >
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  );
}
