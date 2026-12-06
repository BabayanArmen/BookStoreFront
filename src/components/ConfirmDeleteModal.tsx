import { AlertTriangle, Loader2 } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  entityLabel: string;
  itemName: string;
  itemId?: number;
  loading?: boolean;
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  entityLabel,
  itemName,
  itemId,
  loading = false,
}: ConfirmDeleteModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={`Delete ${entityLabel}`} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C2593F]/12 text-[#C2593F] dark:bg-[#E07155]/18 dark:text-[#F08C72]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="text-sm text-[#4A433D] dark:text-[#D1C7BC]">
          <p>
            Are you sure you want to delete{' '}
            <span className="font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">"{itemName}"</span>
            {itemId !== undefined && (
              <span className="ml-1 font-mono-code text-xs text-[#8C8177] dark:text-[#9A8E82]">
                #{itemId}
              </span>
            )}
            ?
          </p>
          <p className="mt-1.5 text-xs text-[#6E655D] dark:text-[#A99D91]">
            This sends a <span className="font-mono-code">DELETE</span> request to the BookStore API.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-xl border border-[#DED5C8] bg-white px-4 py-2 text-sm font-medium text-[#4A433D] transition-colors hover:bg-[#F6F0E7] disabled:opacity-50 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#DFD5CA] dark:hover:bg-[#312924]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => void onConfirm()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C2593F] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A94830] disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Delete {entityLabel}
        </button>
      </div>
    </Modal>
  );
}
