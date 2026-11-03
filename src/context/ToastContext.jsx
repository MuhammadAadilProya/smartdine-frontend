import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
 
const ToastContext = createContext(null);
 
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
 
  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
 
  const toast = useCallback(
    (message, tone = 'success') => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => dismiss(id), 2600);
    },
    [dismiss]
  );
 
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
 
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 px-4 pb-32 sm:pb-8"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <button
            key={t.id}
            onClick={() => dismiss(t.id)}
            className={`animate-toast-in pop-flat pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-xl border-2 border-ink py-2.5 pl-3 pr-4 text-sm font-bold ${
              t.tone === 'error' ? 'bg-flame text-white' : 'bg-leaf text-white'
            }`}
          >
            {t.tone === 'error' ? (
              <AlertCircle size={17} strokeWidth={2.5} className="shrink-0" />
            ) : (
              <CheckCircle2 size={17} strokeWidth={2.5} className="shrink-0" />
            )}
            <span className="text-left">{t.message}</span>
          </button>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
 
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside a ToastProvider');
  return ctx.toast;
}
 