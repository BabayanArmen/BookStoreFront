import { useEffect, useState } from 'react';
import { Calendar, Edit3, Loader2, Trash2, User } from 'lucide-react';
import { booksApi } from '../api/books';
import type { Author, Book } from '../types/api';
import { formatDateTime, getBookCoverPalette } from '../utils/format';
import { Drawer } from './Modal';

interface BookDetailDrawerProps {
  bookId: number | null;
  onClose: () => void;
  authorsById: Map<number, Author>;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
  onSelectAuthor: (authorId: number) => void;
}

export function BookDetailDrawer({
  bookId,
  onClose,
  authorsById,
  onEdit,
  onDelete,
  onSelectAuthor,
}: BookDetailDrawerProps) {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (bookId === null) {
      setBook(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    booksApi
      .getById(bookId)
      .then((res) => {
        if (!cancelled) setBook(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load book.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bookId]);

  const resolvedAuthor =
    book?.author ?? (book?.authorId != null ? authorsById.get(book.authorId) ?? null : null);
  const palette = book ? getBookCoverPalette(book.id, book.title) : null;

  return (
    <Drawer
      open={bookId !== null}
      onClose={onClose}
      title="Book Details"
      subtitle={bookId !== null ? `GET /api/book/${bookId}` : undefined}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-[#6E655D] dark:text-[#A99D91]">
          <Loader2 className="h-7 w-7 animate-spin text-[#C2593F] dark:text-[#E07155]" />
          <p className="mt-3 text-sm">Fetching book record...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#C2593F]/30 bg-[#C2593F]/8 p-4 text-sm text-[#9C3F28] dark:border-[#E07155]/40 dark:bg-[#E07155]/12 dark:text-[#F39F8A]">
          {error}
        </div>
      ) : book && palette ? (
        <div className="space-y-6">
          {/* Stylized miniature hardcover */}
          <div className="flex items-center gap-5 rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2] p-5 dark:border-[#352D27] dark:bg-[#241E1A]">
            <div
              className={`relative flex h-36 w-24 shrink-0 flex-col justify-between overflow-hidden rounded-r-lg rounded-l-xs bg-gradient-to-br ${palette.bg} p-3 shadow-md`}
            >
              <div
                className="absolute inset-y-0 left-0 w-2"
                style={{ backgroundColor: palette.spine }}
              />
              <span
                className="pl-1.5 font-mono-code text-[10px] uppercase tracking-widest opacity-80"
                style={{ color: palette.accent }}
              >
                #{book.id}
              </span>
              <p
                className="line-clamp-3 pl-1.5 font-display text-xs font-semibold leading-tight"
                style={{ color: palette.text }}
              >
                {book.title || 'Untitled'}
              </p>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#E5DDD2] bg-white px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-[#6E655D] dark:border-[#3A312B] dark:bg-[#1D1815] dark:text-[#B5A99D]">
                  ID #{book.id}
                </span>
                {book.isDeleted ? (
                  <span className="rounded-full bg-[#C2593F]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9C3F28] dark:bg-[#E07155]/20 dark:text-[#F39F8A]">
                    Deleted
                  </span>
                ) : (
                  <span className="rounded-full bg-[#2E6F5E]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#225447] dark:bg-[#4EA38B]/20 dark:text-[#7FD1B9]">
                    Active
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-[#1F1A17] break-words dark:text-[#F4EFE8]">
                {book.title || 'Untitled Book'}
              </h3>
              {book.authorId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    if (book.authorId !== null) {
                      onClose();
                      onSelectAuthor(book.authorId);
                    }
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#C2593F] hover:underline dark:text-[#E07155]"
                >
                  <User className="h-3.5 w-3.5" />
                  {resolvedAuthor?.name || `Author #${book.authorId}`}
                </button>
              )}
            </div>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE2D6] bg-white p-4 sm:grid-cols-2 dark:border-[#352D27] dark:bg-[#241E1A]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                Author ID
              </p>
              <p className="mt-1 font-mono-code text-sm text-[#1F1A17] dark:text-[#F4EFE8]">
                {book.authorId ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                Author Name
              </p>
              <p className="mt-1 text-sm font-medium text-[#1F1A17] dark:text-[#F4EFE8]">
                {resolvedAuthor?.name || 'Not loaded'}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                <Calendar className="h-3 w-3" /> Created
              </p>
              <p className="mt-1 text-xs text-[#4A433D] dark:text-[#C5B9AD]">
                {formatDateTime(book.createDate)}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                <Calendar className="h-3 w-3" /> Last Modified
              </p>
              <p className="mt-1 text-xs text-[#4A433D] dark:text-[#C5B9AD]">
                {formatDateTime(book.modifyDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(book);
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F1A17] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#352E29] dark:bg-[#E8B87D] dark:text-[#1F1A17] dark:hover:bg-[#F0C693]"
            >
              <Edit3 className="h-4 w-4" />
              Edit Book
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(book);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C2593F]/30 bg-[#C2593F]/8 px-4 py-2.5 text-sm font-semibold text-[#9C3F28] transition-colors hover:bg-[#C2593F]/15 dark:border-[#E07155]/35 dark:bg-[#E07155]/12 dark:text-[#F39F8A] dark:hover:bg-[#E07155]/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
