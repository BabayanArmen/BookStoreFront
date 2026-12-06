import { ArrowRight, BookOpen, Feather, Layers, Plus, Sparkles, Users } from 'lucide-react';
import type { Author, Book } from '../types/api';
import { formatDate, getAuthorAvatarClass, getBookCoverPalette, getInitials } from '../utils/format';

interface CatalogOverviewProps {
  books: Book[];
  authors: Author[];
  totalBooks: number;
  totalAuthors: number;
  loading: boolean;
  authorsById: Map<number, Author>;
  onNavigate: (tab: 'books' | 'authors') => void;
  onAddBook: () => void;
  onAddAuthor: () => void;
  onSelectBook: (bookId: number) => void;
  onSelectAuthor: (authorId: number) => void;
}

export function CatalogOverview({
  books,
  authors,
  totalBooks,
  totalAuthors,
  loading,
  authorsById,
  onNavigate,
  onAddBook,
  onAddAuthor,
  onSelectBook,
  onSelectAuthor,
}: CatalogOverviewProps) {
  const activeBooksCount = books.filter((b) => !b.isDeleted).length;
  const linkedBooksCount = authors.reduce(
    (sum, a) => sum + (a.bookIds?.length ?? 0),
    0,
  );

  const recentBooks = books.slice(0, 6);
  const featuredAuthors = authors.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E5DDD2] bg-gradient-to-br from-[#231D19] via-[#2F2620] to-[#3E2F26] p-7 text-[#FAF7F2] shadow-lg sm:p-9 dark:border-[#3A312B] dark:from-[#1F1A17] dark:via-[#261F1B] dark:to-[#32261F]">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#C2593F]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-56 w-56 rounded-full bg-[#E8B87D]/12 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-[#F3D8B6]">
              <Sparkles className="h-3.5 w-3.5" />
              BookStore REST API v1.0
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Curate your literary catalog with precision.
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#D8CEC3]">
              Browse, search, and manage books and authors in real time against your{' '}
              <span className="font-mono-code text-xs text-[#F3D8B6]">localhost:7090</span>{' '}
              BookStore service.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onAddBook}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C2593F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#D16449]"
            >
              <Plus className="h-4 w-4" />
              New Book
            </button>
            <button
              type="button"
              onClick={onAddAuthor}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/18"
            >
              <Plus className="h-4 w-4" />
              New Author
            </button>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E7E0D5] bg-white p-5 shadow-2xs dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
              Total Books
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C2593F]/10 text-[#C2593F] dark:bg-[#E07155]/15 dark:text-[#E07155]">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            {loading ? '—' : totalBooks}
          </p>
          <p className="mt-1 text-xs text-[#6E655D] dark:text-[#A99D91]">Catalog volumes recorded</p>
        </div>

        <div className="rounded-2xl border border-[#E7E0D5] bg-white p-5 shadow-2xs dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
              Total Authors
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E6F5E]/10 text-[#2E6F5E] dark:bg-[#4EA38B]/15 dark:text-[#68C1A8]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            {loading ? '—' : totalAuthors}
          </p>
          <p className="mt-1 text-xs text-[#6E655D] dark:text-[#A99D91]">Registered writers</p>
        </div>

        <div className="rounded-2xl border border-[#E7E0D5] bg-white p-5 shadow-2xs dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
              Active Titles
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B45309]/10 text-[#B45309] dark:bg-[#E8B87D]/15 dark:text-[#E8B87D]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            {loading ? '—' : activeBooksCount}
          </p>
          <p className="mt-1 text-xs text-[#6E655D] dark:text-[#A99D91]">In current snapshot</p>
        </div>

        <div className="rounded-2xl border border-[#E7E0D5] bg-white p-5 shadow-2xs dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C8177] dark:text-[#9A8E82]">
              Author–Book Links
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B4158]/10 text-[#5B4158] dark:bg-[#B985B3]/15 dark:text-[#D9A7D3]">
              <Feather className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            {loading ? '—' : linkedBooksCount}
          </p>
          <p className="mt-1 text-xs text-[#6E655D] dark:text-[#A99D91]">
            Assigned bibliography items
          </p>
        </div>
      </section>

      {/* Two-Column Showcase */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Books */}
        <section className="rounded-2xl border border-[#E7E0D5] bg-white p-6 shadow-2xs lg:col-span-7 dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
                Latest Volumes
              </h2>
              <p className="text-xs text-[#6E655D] dark:text-[#A99D91]">
                Click any book to inspect full metadata
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2593F] hover:underline dark:text-[#E07155]"
            >
              View all books
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentBooks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDD4C7] bg-[#FAF7F2] px-4 py-10 text-center dark:border-[#3A312B] dark:bg-[#241E1A]">
              <p className="text-sm font-medium text-[#5A5149] dark:text-[#C5B9AD]">
                No books found yet
              </p>
              <button
                type="button"
                onClick={onAddBook}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1F1A17] px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-[#C2593F]"
              >
                <Plus className="h-3.5 w-3.5" /> Add first book
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recentBooks.map((book) => {
                const palette = getBookCoverPalette(book.id, book.title);
                const author =
                  book.author ??
                  (book.authorId != null ? authorsById.get(book.authorId) : undefined);

                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="group flex items-center gap-3.5 rounded-xl border border-[#EDE6DB] bg-[#FAF7F2]/60 p-3 text-left transition-all hover:border-[#C2593F]/40 hover:bg-white hover:shadow-sm dark:border-[#332B25] dark:bg-[#241E1A] dark:hover:border-[#E07155]/50 dark:hover:bg-[#2B241F]"
                  >
                    <div
                      className={`relative flex h-16 w-11 shrink-0 flex-col justify-between overflow-hidden rounded-r-md rounded-l-xs bg-gradient-to-br ${palette.bg} p-1.5 shadow-xs`}
                    >
                      <div
                        className="absolute inset-y-0 left-0 w-1"
                        style={{ backgroundColor: palette.spine }}
                      />
                      <span
                        className="pl-1 font-mono-code text-[8px] opacity-80"
                        style={{ color: palette.accent }}
                      >
                        #{book.id}
                      </span>
                      <span
                        className="line-clamp-2 pl-1 font-display text-[9px] font-semibold leading-tight"
                        style={{ color: palette.text }}
                      >
                        {book.title || 'Untitled'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1F1A17] group-hover:text-[#C2593F] dark:text-[#F4EFE8] dark:group-hover:text-[#E07155]">
                        {book.title || 'Untitled Book'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#6E655D] dark:text-[#A99D91]">
                        {author?.name || (book.authorId ? `Author #${book.authorId}` : 'No author')}
                      </p>
                      <p className="mt-1 font-mono-code text-[10px] text-[#9A8F84] dark:text-[#8E8276]">
                        {formatDate(book.createDate)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Authors Directory Preview */}
        <section className="rounded-2xl border border-[#E7E0D5] bg-white p-6 shadow-2xs lg:col-span-5 dark:border-[#352D27] dark:bg-[#1D1815]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
                Authors
              </h2>
              <p className="text-xs text-[#6E655D] dark:text-[#A99D91]">
                Select an author to view their works
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('authors')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2593F] hover:underline dark:text-[#E07155]"
            >
              Directory
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {featuredAuthors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDD4C7] bg-[#FAF7F2] px-4 py-10 text-center dark:border-[#3A312B] dark:bg-[#241E1A]">
              <p className="text-sm font-medium text-[#5A5149] dark:text-[#C5B9AD]">
                No authors found yet
              </p>
              <button
                type="button"
                onClick={onAddAuthor}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1F1A17] px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-[#C2593F]"
              >
                <Plus className="h-3.5 w-3.5" /> Add first author
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {featuredAuthors.map((author) => {
                const count = author.bookIds?.length ?? 0;
                return (
                  <button
                    key={author.id}
                    type="button"
                    onClick={() => onSelectAuthor(author.id)}
                    className="group flex w-full items-center justify-between rounded-xl border border-[#EDE6DB] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-left transition-all hover:border-[#C2593F]/40 hover:bg-white hover:shadow-sm dark:border-[#332B25] dark:bg-[#241E1A] dark:hover:border-[#E07155]/50 dark:hover:bg-[#2B241F]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${getAuthorAvatarClass(author.id)}`}
                      >
                        {getInitials(author.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1F1A17] group-hover:text-[#C2593F] dark:text-[#F4EFE8] dark:group-hover:text-[#E07155]">
                          {author.name || 'Unnamed Author'}
                        </p>
                        <p className="font-mono-code text-[11px] text-[#8C8177] dark:text-[#9A8E82]">
                          ID #{author.id}
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 rounded-full border border-[#E5DDD2] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#5A5149] dark:border-[#3A312B] dark:bg-[#1D1815] dark:text-[#C5B9AD]">
                      {count} {count === 1 ? 'book' : 'books'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
