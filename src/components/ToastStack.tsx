import { AlertCircle, CheckCircle2, Sparkles, X } from 'lucide-react';

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-3 left-3 right-3 sm:left-auto sm:top-5 sm:right-5 sm:w-80 z-[60] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#fb7185] shrink-0" />
          ) : toast.tone === 'info' ? (
            <Sparkles className="w-4 h-4 text-[#7dd3fc] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#f472b6] shrink-0" />
          );

        const borderClass =
          toast.tone === 'error'
            ? 'border-[#fb7185]/35'
            : toast.tone === 'info'
              ? 'border-[#7dd3fc]/30'
              : 'border-[#f472b6]/30';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl bg-[#17181c]/95 backdrop-blur-md border ${borderClass} px-3.5 py-2.5 shadow-2xl text-xs text-white transition-all`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {icon}
              <span className="truncate font-medium">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
