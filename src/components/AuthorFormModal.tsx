import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2, User } from 'lucide-react';
import { Modal } from './Modal';
import type { Author, Book, CreateAuthorDto, UpdateAuthorDto } from '../types/api';

interface AuthorFormModalProps {
  open: boolean;
  onClose: () => void;
  author?: Author | null;
  books: Book[];
  onSubmitCreate: (payload: CreateAuthorDto) => Promise<void>;
  onSubmitUpdate: (payload: UpdateAuthorDto) => Promise<void>;
}

export function AuthorFormModal({
  open,
  onClose,
  author,
  books,
  onSubmitCreate,
  onSubmitUpdate,
}: AuthorFormModalProps) {
  const isEditing = Boolean(author);
  const [name, setName] = useState('');
  const [selectedBookIds, setSelectedBookIds] = useState<number[]>([]);
  const [publisherIdsInput, setPublisherIdsInput] = useState('');
  const [isDeleted, setIsDeleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (author) {
      setName(author.name ?? '');
      setSelectedBookIds(author.bookIds ?? []);
      setPublisherIdsInput((author.publisherIds ?? []).join(', '));
      setIsDeleted(Boolean(author.isDeleted));
    } else {
      setName('');
      setSelectedBookIds([]);
      setPublisherIdsInput('');
      setIsDeleted(false);
    }
    setError(null);
  }, [open, author]);

  const toggleBookId = (id: number) => {
    setSelectedBookIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const parsePublisherIds = (): number[] | null => {
    const trimmed = publisherIdsInput.trim();
    if (!trimmed) return [];
    const tokens = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsed: number[] = [];
    for (const token of tokens) {
      const num = Number(token);
      if (!Number.isInteger(num) || num <= 0) {
        return null;
      }
      if (!parsed.includes(num)) parsed.push(num);
    }
    return parsed;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter an author name.');
      return;
    }

    const publisherIds = parsePublisherIds();
    if (publisherIds === null) {
      setError('Publisher IDs must be positive integers separated by commas.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (isEditing && author) {
        await onSubmitUpdate({
          id: author.id,
          name: trimmedName,
          bookIds: selectedBookIds,
          publisherIds,
          createDate: author.createDate,
          modifyDate: new Date().toISOString(),
          isDeleted,
        });
      } else {
        await onSubmitCreate({
          name: trimmedName,
          bookIds: selectedBookIds,
          publisherIds,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save author.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Author' : 'Add New Author'}
      subtitle={
        isEditing && author
          ? `Updating Author #${author.id}`
          : 'Register a new author in the BookStore directory'
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-[#C2593F]/30 bg-[#C2593F]/8 px-3.5 py-2.5 text-xs font-medium text-[#9C3F28] dark:border-[#E07155]/40 dark:bg-[#E07155]/12 dark:text-[#F39F8A]">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E655D] dark:text-[#A99D91]">
            Author Name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8F83] dark:text-[#8E8276]" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Carlos Ruiz Zafón"
              autoFocus
              className="w-full rounded-xl border border-[#DDD4C7] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#1F1A17] placeholder:text-[#A89E93] focus:border-[#C2593F] focus:outline-none focus:ring-2 focus:ring-[#C2593F]/15 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:placeholder:text-[#7B7065] dark:focus:border-[#E07155]"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6E655D] dark:text-[#A99D91]">
              Linked Books ({selectedBookIds.length})
            </label>
            {selectedBookIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedBookIds([])}
                className="text-[11px] font-medium text-[#C2593F] hover:underline dark:text-[#E07155]"
              >
                Clear selection
              </button>
            )}
          </div>

          {books.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDD4C7] bg-[#FAF7F2] px-3.5 py-3 text-xs text-[#7D7369] dark:border-[#3A312B] dark:bg-[#241E1A] dark:text-[#A99D91]">
              No existing books available to link yet.
            </div>
          ) : (
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] p-2.5 dark:border-[#352D27] dark:bg-[#241E1A]">
              {books.map((book) => {
                const checked = selectedBookIds.includes(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => toggleBookId(book.id)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      checked
                        ? 'border-[#C2593F]/40 bg-white text-[#1F1A17] shadow-2xs dark:border-[#E07155]/50 dark:bg-[#2F2722] dark:text-[#F4EFE8]'
                        : 'border-transparent bg-transparent text-[#5A5149] hover:bg-white/70 dark:text-[#C0B4A8] dark:hover:bg-[#2B241F]'
                    }`}
                  >
                    <span className="truncate font-medium">
                      {book.title || 'Untitled Book'}
                      <span className="ml-1.5 font-mono-code text-[11px] text-[#8C8177] dark:text-[#9A8E82]">
                        #{book.id}
                      </span>
                    </span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#C2593F] bg-[#C2593F] text-white dark:border-[#E07155] dark:bg-[#E07155]'
                          : 'border-[#CFC4B4] bg-white dark:border-[#4D423A] dark:bg-[#1D1815]'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E655D] dark:text-[#A99D91]">
            Publisher IDs (Optional)
          </label>
          <input
            type="text"
            value={publisherIdsInput}
            onChange={(e) => setPublisherIdsInput(e.target.value)}
            placeholder="e.g. 1, 2, 5"
            className="w-full rounded-xl border border-[#DDD4C7] bg-white px-3.5 py-2.5 font-mono-code text-xs text-[#1F1A17] placeholder:font-sans placeholder:text-[#A89E93] focus:border-[#C2593F] focus:outline-none focus:ring-2 focus:ring-[#C2593F]/15 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:placeholder:text-[#7B7065] dark:focus:border-[#E07155]"
          />
          <p className="mt-1 text-[11px] text-[#8C8177] dark:text-[#8E8276]">
            Comma-separated integers sent as <span className="font-mono-code">publisherIds</span>.
          </p>
        </div>

        {isEditing && (
          <label className="flex items-center justify-between rounded-xl border border-[#EAE2D6] bg-[#FAF7F2] px-3.5 py-2.5 dark:border-[#352D27] dark:bg-[#241E1A]">
            <div>
              <span className="text-sm font-medium text-[#1F1A17] dark:text-[#F4EFE8]">
                Mark as Deleted
              </span>
              <p className="text-[11px] text-[#6E655D] dark:text-[#A99D91]">
                Sets <span className="font-mono-code">isDeleted</span> flag on update
              </p>
            </div>
            <input
              type="checkbox"
              checked={isDeleted}
              onChange={(e) => setIsDeleted(e.target.checked)}
              className="h-4 w-4 rounded border-[#CFC4B4] accent-[#C2593F]"
            />
          </label>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-[#DED5C8] bg-white px-4 py-2 text-sm font-medium text-[#4A433D] transition-colors hover:bg-[#F6F0E7] dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#DFD5CA] dark:hover:bg-[#312924]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F1A17] px-5 py-2 text-sm font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#352E29] disabled:opacity-60 dark:bg-[#C2593F] dark:text-white dark:hover:bg-[#D16449]"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEditing ? 'Save Changes' : 'Create Author'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
