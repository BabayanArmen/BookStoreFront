import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import type { Author, Book, CreateBookDto, UpdateBookDto } from '../types/api';

interface BookFormModalProps {
  open: boolean;
  onClose: () => void;
  book?: Book | null;
  defaultAuthorId?: number | null;
  authors: Author[];
  onSubmitCreate: (payload: CreateBookDto) => Promise<void>;
  onSubmitUpdate: (payload: UpdateBookDto) => Promise<void>;
}

export function BookFormModal({
  open,
  onClose,
  book,
  defaultAuthorId,
  authors,
  onSubmitCreate,
  onSubmitUpdate,
}: BookFormModalProps) {
  const isEditing = Boolean(book);
  const [title, setTitle] = useState('');
  const [authorId, setAuthorId] = useState<string>('');
  const [isDeleted, setIsDeleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (book) {
      setTitle(book.title ?? '');
      setAuthorId(book.authorId !== null && book.authorId !== undefined ? String(book.authorId) : '');
      setIsDeleted(Boolean(book.isDeleted));
    } else {
      setTitle('');
      const initialAuthor =
        defaultAuthorId ?? (authors.length > 0 ? authors[0].id : undefined);
      setAuthorId(initialAuthor !== undefined ? String(initialAuthor) : '');
      setIsDeleted(false);
    }
    setError(null);
  }, [open, book, defaultAuthorId, authors]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a book title.');
      return;
    }

    const parsedAuthorId = Number(authorId);
    if (!authorId || Number.isNaN(parsedAuthorId) || parsedAuthorId <= 0) {
      setError('Please select a valid author.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (isEditing && book) {
        await onSubmitUpdate({
          id: book.id,
          title: trimmedTitle,
          authorId: parsedAuthorId,
          createDate: book.createDate,
          modifyDate: new Date().toISOString(),
          isDeleted,
        });
      } else {
        await onSubmitCreate({
          title: trimmedTitle,
          authorId: parsedAuthorId,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save book.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Book' : 'Add New Book'}
      subtitle={
        isEditing && book
          ? `Updating Book #${book.id}`
          : 'Create a new volume in the BookStore catalog'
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
            Book Title
          </label>
          <div className="relative">
            <BookOpen className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8F83] dark:text-[#8E8276]" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Shadow of the Wind"
              autoFocus
              className="w-full rounded-xl border border-[#DDD4C7] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#1F1A17] placeholder:text-[#A89E93] focus:border-[#C2593F] focus:outline-none focus:ring-2 focus:ring-[#C2593F]/15 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:placeholder:text-[#7B7065] dark:focus:border-[#E07155]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E655D] dark:text-[#A99D91]">
            Author
          </label>
          {authors.length > 0 ? (
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className="w-full rounded-xl border border-[#DDD4C7] bg-white px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#C2593F] focus:outline-none focus:ring-2 focus:ring-[#C2593F]/15 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:focus:border-[#E07155]"
            >
              <option value="">Select an author...</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name || 'Unnamed Author'} (#{a.id})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="number"
              min={1}
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              placeholder="Enter Author ID (e.g. 1)"
              className="w-full rounded-xl border border-[#DDD4C7] bg-white px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#C2593F] focus:outline-none focus:ring-2 focus:ring-[#C2593F]/15 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8]"
            />
          )}
          <p className="mt-1 text-[11px] text-[#8C8177] dark:text-[#8E8276]">
            Maps to <span className="font-mono-code">authorId</span> in the BookStore API.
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
            {isEditing ? 'Save Changes' : 'Create Book'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
