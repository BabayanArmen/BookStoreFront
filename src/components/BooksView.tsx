import {
  BookOpen,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import type { Author, Book, PageInfo } from '../types/api';
import { formatDate, getBookCoverPalette } from '../utils/format';
import { Pagination } from './Pagination';

export type DeletedFilter = 'all' | 'active' | 'deleted';
export type ViewMode = 'grid' | 'table';

interface BooksViewProps {
  books: Book[];
  pageInfo: PageInfo | null;
  loading: boolean;
  error: string | null;
  authorsById: Map<number, Author>;
  searchTitle: string;
  searchId: string;
  deletedFilter: DeletedFilter;
  skip: number;
  take: number;
  viewMode: ViewMode;
  onSearchTitleChange: (value: string) => void;
  onSearchIdChange: (value: string) => void;
  onDeletedFilterChange: (value: DeletedFilter) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onPageChange: (nextSkip: number) => void;
  onPageSizeChange: (nextTake: number) => void;
  onRefresh: () => void;
  onAddBook: () => void;
  onViewBook: (bookId: number) => void;
  onEditBook: (book: Book) => void;
  onDeleteBook: (book: Book) => void;
  onSelectAuthor: (authorId: number) => void;
}

export function BooksView({
  books,
  pageInfo,
  loading,
  error,
  authorsById,
  searchTitle,
  searchId,
  deletedFilter,
  skip,
  take,
  viewMode,
  onSearchTitleChange,
  onSearchIdChange,
  onDeletedFilterChange,
  onViewModeChange,
  onPageChange,
  onPageSizeChange,
  onRefresh,
  onAddBook,
  onViewBook,
  onEditBook,
  onDeleteBook,
  onSelectAuthor,
}: BooksViewProps) {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            Books Catalog
          </h1>
          <p className="mt-1 text-sm text-[#6E655D] dark:text-[#A99D91]">
            Browse, filter, and edit titles via{' '}
            <span className="font-mono-code text-xs text-[#8C8177] dark:text-[#9A8E82]">
              /api/book
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DED5C8] bg-white px-3.5 py-2 text-sm font-medium text-[#4A433D] transition-colors hover:bg-[#F5EFE6] disabled:opacity-50 dark:border-[#3A312B] dark:bg-[#1D1815] dark:text-[#DFD5CA] dark:hover:bg-[#2A231E]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onAddBook}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C2593F] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A94830]"
          >
            <Plus className="h-4 w-4" />
            Add Book
          </button>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E0D5] bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between dark:border-[#352D27] dark:bg-[#1D1815]">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8F83] dark:text-[#8E8276]" />
            <input
              type="text"
              value={searchTitle}
              onChange={(e) => onSearchTitleChange(e.target.value)}
              placeholder="Search by book title..."
              className="w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] py-2 pl-10 pr-3.5 text-sm text-[#1F1A17] placeholder:text-[#A89E93] focus:border-[#C2593F] focus:bg-white focus:outline-none dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:placeholder:text-[#7B7065] dark:focus:border-[#E07155] dark:focus:bg-[#2B241F]"
            />
          </div>

          <input
            type="number"
            min={1}
            value={searchId}
            onChange={(e) => onSearchIdChange(e.target.value)}
            placeholder="ID #"
            className="w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 py-2 font-mono-code text-sm text-[#1F1A17] placeholder:font-sans placeholder:text-[#A89E93] focus:border-[#C2593F] focus:bg-white focus:outline-none sm:w-28 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8] dark:placeholder:text-[#7B7065] dark:focus:border-[#E07155] dark:focus:bg-[#2B241F]"
          />

          <div className="inline-flex rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] p-1 dark:border-[#3A312B] dark:bg-[#26201C]">
            {(['all', 'active', 'deleted'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onDeletedFilterChange(status)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  deletedFilter === status
                    ? 'bg-white text-[#1F1A17] shadow-2xs dark:bg-[#382F29] dark:text-[#F4EFE8]'
                    : 'text-[#6E655D] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:text-[#F4EFE8]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="inline-flex self-end rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] p-1 lg:self-auto dark:border-[#3A312B] dark:bg-[#26201C]">
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'grid'
                ? 'bg-white text-[#1F1A17] shadow-2xs dark:bg-[#382F29] dark:text-[#F4EFE8]'
                : 'text-[#6E655D] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:text-[#F4EFE8]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'table'
                ? 'bg-white text-[#1F1A17] shadow-2xs dark:bg-[#382F29] dark:text-[#F4EFE8]'
                : 'text-[#6E655D] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:text-[#F4EFE8]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-2xl border border-[#C2593F]/30 bg-[#C2593F]/8 p-4 text-sm text-[#9C3F28] dark:border-[#E07155]/40 dark:bg-[#E07155]/12 dark:text-[#F39F8A]">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && books.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-[#E7E0D5] bg-white/70 p-5 dark:border-[#352D27] dark:bg-[#1D1815]/70"
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CEC0] bg-white px-6 py-16 text-center dark:border-[#3A312B] dark:bg-[#1D1815]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF7F2] text-[#8C8177] dark:bg-[#26201C] dark:text-[#9A8E82]">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            No matching books
          </h3>
          <p className="mt-1 text-sm text-[#6E655D] dark:text-[#A99D91]">
            Try adjusting your title search or status filter, or add a new book.
          </p>
          <button
            type="button"
            onClick={onAddBook}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1F1A17] px-4 py-2 text-sm font-semibold text-white hover:bg-[#352E29] dark:bg-[#C2593F] dark:hover:bg-[#D16449]"
          >
            <Plus className="h-4 w-4" />
            Add Book
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const palette = getBookCoverPalette(book.id, book.title);
            const author =
              book.author ??
              (book.authorId != null ? authorsById.get(book.authorId) : undefined);

            return (
              <article
                key={book.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#E7E0D5] bg-white p-5 shadow-2xs transition-all hover:border-[#C2593F]/45 hover:shadow-md dark:border-[#352D27] dark:bg-[#1D1815] dark:hover:border-[#E07155]/50"
              >
                <div className="flex items-start gap-4">
                  {/* Cover */}
                  <button
                    type="button"
                    onClick={() => onViewBook(book.id)}
                    className={`relative flex h-28 w-20 shrink-0 flex-col justify-between overflow-hidden rounded-r-lg rounded-l-xs bg-gradient-to-br ${palette.bg} p-2.5 text-left shadow-sm transition-transform group-hover:-translate-y-0.5`}
                  >
                    <div
                      className="absolute inset-y-0 left-0 w-1.5"
                      style={{ backgroundColor: palette.spine }}
                    />
                    <span
                      className="pl-1.5 font-mono-code text-[9px] uppercase tracking-widest opacity-85"
                      style={{ color: palette.accent }}
                    >
                      #{book.id}
                    </span>
                    <span
                      className="line-clamp-3 pl-1.5 font-display text-[11px] font-semibold leading-tight"
                      style={{ color: palette.text }}
                    >
                      {book.title || 'Untitled'}
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] text-[#8C8177] dark:text-[#9A8E82]">
                        ID #{book.id}
                      </span>
                      {book.isDeleted ? (
                        <span className="rounded-full bg-[#C2593F]/12 px-2 py-0.5 text-[10px] font-semibold text-[#9C3F28] dark:bg-[#E07155]/20 dark:text-[#F39F8A]">
                          Deleted
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#2E6F5E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#225447] dark:bg-[#4EA38B]/20 dark:text-[#7FD1B9]">
                          Active
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewBook(book.id)}
                      className="mt-1.5 block text-left"
                    >
                      <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-[#1F1A17] transition-colors group-hover:text-[#C2593F] dark:text-[#F4EFE8] dark:group-hover:text-[#E07155]">
                        {book.title || 'Untitled Book'}
                      </h3>
                    </button>

                    {book.authorId !== null ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (book.authorId !== null) onSelectAuthor(book.authorId);
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655D] hover:text-[#C2593F] dark:text-[#A99D91] dark:hover:text-[#E07155]"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span className="truncate">
                          {author?.name || `Author #${book.authorId}`}
                        </span>
                      </button>
                    ) : (
                      <p className="mt-2 text-xs text-[#9B8F83] dark:text-[#8E8276]">
                        No author assigned
                      </p>
                    )}

                    <p className="mt-2 text-[11px] text-[#9A8F84] dark:text-[#8E8276]">
                      Added {formatDate(book.createDate)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-[#F1EAE0] pt-3 dark:border-[#2E2722]">
                  <button
                    type="button"
                    onClick={() => onViewBook(book.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5A5149] transition-colors hover:bg-[#FAF7F2] hover:text-[#1F1A17] dark:text-[#B5A99D] dark:hover:bg-[#2B241F] dark:hover:text-[#F4EFE8]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditBook(book)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5A5149] transition-colors hover:bg-[#FAF7F2] hover:text-[#1F1A17] dark:text-[#B5A99D] dark:hover:bg-[#2B241F] dark:hover:text-[#F4EFE8]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBook(book)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#C2593F] transition-colors hover:bg-[#C2593F]/10 dark:text-[#E07155] dark:hover:bg-[#E07155]/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E7E0D5] bg-white shadow-2xs dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE8DE] bg-[#FAF7F2] text-[11px] font-semibold uppercase tracking-wider text-[#7D7369] dark:border-[#2E2722] dark:bg-[#241E1A] dark:text-[#A99D91]">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE2] dark:divide-[#2C2520]">
                {books.map((book) => {
                  const author =
                    book.author ??
                    (book.authorId != null ? authorsById.get(book.authorId) : undefined);

                  return (
                    <tr
                      key={book.id}
                      className="transition-colors hover:bg-[#FAF7F2]/70 dark:hover:bg-[#26201C]"
                    >
                      <td className="px-4 py-3 font-mono-code text-xs text-[#6E655D] dark:text-[#9A8E82]">
                        #{book.id}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#1F1A17] dark:text-[#F4EFE8]">
                        <button
                          type="button"
                          onClick={() => onViewBook(book.id)}
                          className="text-left hover:text-[#C2593F] hover:underline dark:hover:text-[#E07155]"
                        >
                          {book.title || 'Untitled Book'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5A5149] dark:text-[#B5A99D]">
                        {book.authorId !== null ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (book.authorId !== null) onSelectAuthor(book.authorId);
                            }}
                            className="hover:text-[#C2593F] hover:underline dark:hover:text-[#E07155]"
                          >
                            {author?.name || `Author #${book.authorId}`}
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {book.isDeleted ? (
                          <span className="rounded-full bg-[#C2593F]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#9C3F28] dark:bg-[#E07155]/20 dark:text-[#F39F8A]">
                            Deleted
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#2E6F5E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#225447] dark:bg-[#4EA38B]/20 dark:text-[#7FD1B9]">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6E655D] dark:text-[#A99D91]">
                        {formatDate(book.createDate)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onViewBook(book.id)}
                            className="rounded-lg p-1.5 text-[#6E655D] hover:bg-[#F3EDE3] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:bg-[#312924] dark:hover:text-[#F4EFE8]"
                            title="Inspect book"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditBook(book)}
                            className="rounded-lg p-1.5 text-[#6E655D] hover:bg-[#F3EDE3] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:bg-[#312924] dark:hover:text-[#F4EFE8]"
                            title="Edit book"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBook(book)}
                            className="rounded-lg p-1.5 text-[#C2593F] hover:bg-[#C2593F]/10 dark:text-[#E07155] dark:hover:bg-[#E07155]/15"
                            title="Delete book"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination
        pageInfo={pageInfo}
        currentSkip={skip}
        pageSize={take}
        itemCount={books.length}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
