import { useEffect, useState } from 'react';
import { BookOpen, Calendar, Edit3, Loader2, Plus, Trash2 } from 'lucide-react';
import { authorsApi } from '../api/authors';
import type { Author } from '../types/api';
import { formatDateTime, getAuthorAvatarClass, getInitials } from '../utils/format';
import { Drawer } from './Modal';

interface AuthorDetailDrawerProps {
  authorId: number | null;
  onClose: () => void;
  onEdit: (author: Author) => void;
  onDelete: (author: Author) => void;
  onSelectBook: (bookId: number) => void;
  onAddBookForAuthor: (authorId: number) => void;
}

export function AuthorDetailDrawer({
  authorId,
  onClose,
  onEdit,
  onDelete,
  onSelectBook,
  onAddBookForAuthor,
}: AuthorDetailDrawerProps) {
  const [author, setAuthor] = useState<Author | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authorId === null) {
      setAuthor(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    authorsApi
      .getById(authorId)
      .then((res) => {
        if (!cancelled) setAuthor(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load author.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authorId]);

  const books = author?.books ?? [];
  const bookIds = author?.bookIds ?? [];
  const publisherIds = author?.publisherIds ?? [];

  return (
    <Drawer
      open={authorId !== null}
      onClose={onClose}
      title="Author Profile"
      subtitle={authorId !== null ? `GET /api/author/${authorId}` : undefined}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-[#6E655D] dark:text-[#A99D91]">
          <Loader2 className="h-7 w-7 animate-spin text-[#C2593F] dark:text-[#E07155]" />
          <p className="mt-3 text-sm">Fetching author details...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#C2593F]/30 bg-[#C2593F]/8 p-4 text-sm text-[#9C3F28] dark:border-[#E07155]/40 dark:bg-[#E07155]/12 dark:text-[#F39F8A]">
          {error}
        </div>
      ) : author ? (
        <div className="space-y-6">
          <div className="flex items-center gap-4 rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2] p-5 dark:border-[#352D27] dark:bg-[#241E1A]">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border font-display text-xl font-bold ${getAuthorAvatarClass(author.id)}`}
            >
              {getInitials(author.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#E5DDD2] bg-white px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-[#6E655D] dark:border-[#3A312B] dark:bg-[#1D1815] dark:text-[#B5A99D]">
                  ID #{author.id}
                </span>
                {author.isDeleted ? (
                  <span className="rounded-full bg-[#C2593F]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9C3F28] dark:bg-[#E07155]/20 dark:text-[#F39F8A]">
                    Deleted
                  </span>
                ) : (
                  <span className="rounded-full bg-[#2E6F5E]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#225447] dark:bg-[#4EA38B]/20 dark:text-[#7FD1B9]">
                    Active
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1F1A17] break-words dark:text-[#F4EFE8]">
                {author.name || 'Unnamed Author'}
              </h3>
            </div>
          </div>

          {/* Dates & IDs */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE2D6] bg-white p-4 sm:grid-cols-2 dark:border-[#352D27] dark:bg-[#241E1A]">
            <div>
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                <Calendar className="h-3 w-3" /> Created
              </p>
              <p className="mt-1 text-xs text-[#4A433D] dark:text-[#C5B9AD]">
                {formatDateTime(author.createDate)}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                <Calendar className="h-3 w-3" /> Last Modified
              </p>
              <p className="mt-1 text-xs text-[#4A433D] dark:text-[#C5B9AD]">
                {formatDateTime(author.modifyDate)}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
                Publisher IDs
              </p>
              {publisherIds.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {publisherIds.map((pid) => (
                    <span
                      key={pid}
                      className="rounded-md border border-[#E5DDD2] bg-[#FAF7F2] px-2 py-0.5 font-mono-code text-xs text-[#4A433D] dark:border-[#3A312B] dark:bg-[#1D1815] dark:text-[#C5B9AD]"
                    >
                      Publisher #{pid}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-xs text-[#8C8177] dark:text-[#8E8276]">None assigned</p>
              )}
            </div>
          </div>

          {/* Bibliography */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-display text-base font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
                Published Books ({books.length || bookIds.length})
              </h4>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddBookForAuthor(author.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DED5C8] bg-white px-2.5 py-1 text-xs font-semibold text-[#1F1A17] transition-colors hover:bg-[#FAF7F2] dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:hover:bg-[#312924]"
              >
                <Plus className="h-3.5 w-3.5 text-[#C2593F] dark:text-[#E07155]" />
                Add Book
              </button>
            </div>

            {books.length > 0 ? (
              <div className="space-y-2">
                {books.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectBook(b.id);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[#EAE2D6] bg-white px-4 py-3 text-left transition-all hover:border-[#C2593F]/40 hover:shadow-xs dark:border-[#352D27] dark:bg-[#241E1A] dark:hover:border-[#E07155]/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C2593F]/10 text-[#C2593F] dark:bg-[#E07155]/15 dark:text-[#E07155]">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <span className="truncate text-sm font-medium text-[#1F1A17] dark:text-[#F4EFE8]">
                        {b.title || `Book #${b.id}`}
                      </span>
                    </div>
                    <span className="ml-2 shrink-0 font-mono-code text-xs text-[#8C8177] dark:text-[#9A8E82]">
                      #{b.id}
                    </span>
                  </button>
                ))}
              </div>
            ) : bookIds.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {bookIds.map((bid) => (
                  <button
                    key={bid}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectBook(bid);
                    }}
                    className="rounded-lg border border-[#E5DDD2] bg-white px-3 py-1.5 font-mono-code text-xs text-[#1F1A17] hover:border-[#C2593F] dark:border-[#352D27] dark:bg-[#241E1A] dark:text-[#F4EFE8] dark:hover:border-[#E07155]"
                  >
                    Book #{bid}
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DDD4C7] bg-[#FAF7F2] px-4 py-5 text-center text-xs text-[#7D7369] dark:border-[#3A312B] dark:bg-[#241E1A] dark:text-[#A99D91]">
                No books associated with this author yet.
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(author);
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F1A17] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#352E29] dark:bg-[#E8B87D] dark:text-[#1F1A17] dark:hover:bg-[#F0C693]"
            >
              <Edit3 className="h-4 w-4" />
              Edit Author
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(author);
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
