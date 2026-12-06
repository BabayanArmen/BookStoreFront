import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1F1A17]/45 p-4 backdrop-blur-[2px] dark:bg-black/65"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${maxWidthClass} overflow-hidden rounded-2xl border border-[#E5DDD2] bg-[#FFFDF9] shadow-2xl dark:border-[#352D27] dark:bg-[#1D1815]`}
      >
        <div className="flex items-start justify-between border-b border-[#EFE8DE] px-6 py-4 dark:border-[#2E2722]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#6E655D] dark:text-[#A99D91]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8C8177] transition-colors hover:bg-[#F3EDE3] hover:text-[#1F1A17] dark:text-[#9A8E82] dark:hover:bg-[#2C2520] dark:hover:text-[#F4EFE8]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function Drawer({ open, onClose, title, subtitle, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#1F1A17]/40 backdrop-blur-[2px] dark:bg-black/65"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex h-full w-full max-w-lg flex-col border-l border-[#E5DDD2] bg-[#FFFDF9] shadow-2xl dark:border-[#352D27] dark:bg-[#1D1815]"
      >
        <div className="flex items-start justify-between border-b border-[#EFE8DE] px-6 py-5 dark:border-[#2E2722]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#6E655D] dark:text-[#A99D91]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8C8177] transition-colors hover:bg-[#F3EDE3] hover:text-[#1F1A17] dark:text-[#9A8E82] dark:hover:bg-[#2C2520] dark:hover:text-[#F4EFE8]"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
