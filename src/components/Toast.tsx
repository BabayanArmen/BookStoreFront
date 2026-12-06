import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type: 'success' | 'error';
  title: string;
  message?: string;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-all dark:bg-[#211C18]/95 ${
              isSuccess
                ? 'border-[#2E6F5E]/30 dark:border-[#4EA38B]/35'
                : 'border-[#C2593F]/35 dark:border-[#E07155]/40'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess ? (
                <CheckCircle2 className="h-5 w-5 text-[#2E6F5E] dark:text-[#68C1A8]" />
              ) : (
                <AlertCircle className="h-5 w-5 text-[#C2593F] dark:text-[#E07155]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
                {toast.title}
              </p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-[#6E655D] break-words dark:text-[#B5A99D]">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-[#8C8177] transition-colors hover:bg-[#F3EDE3] hover:text-[#1F1A17] dark:text-[#9A8E82] dark:hover:bg-[#2E2722] dark:hover:text-[#F4EFE8]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
