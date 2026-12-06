import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  ExternalLink,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { authorsApi } from './api/authors';
import { booksApi } from './api/books';
import { AuthorDetailDrawer } from './components/AuthorDetailDrawer';
import { AuthorFormModal } from './components/AuthorFormModal';
import { AuthorsView } from './components/AuthorsView';
import { BookDetailDrawer } from './components/BookDetailDrawer';
import { BookFormModal } from './components/BookFormModal';
import { BooksView, type DeletedFilter, type ViewMode } from './components/BooksView';
import { CatalogOverview } from './components/CatalogOverview';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { ToastContainer, type ToastItem } from './components/Toast';
import type {
  Author,
  Book,
  CreateAuthorDto,
  CreateBookDto,
  PageInfo,
  UpdateAuthorDto,
  UpdateBookDto,
} from './types/api';

type NavTab = 'overview' | 'books' | 'authors';
type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('bookstore-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function mapDeletedFilter(filter: DeletedFilter): boolean | undefined {
  if (filter === 'active') return false;
  if (filter === 'deleted') return true;
  return undefined;
}

export function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'offline'>('checking');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('bookstore-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Reference datasets for dropdowns & name resolution
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [allAuthors, setAllAuthors] = useState<Author[]>([]);
  const [totalBooksCount, setTotalBooksCount] = useState(0);
  const [totalAuthorsCount, setTotalAuthorsCount] = useState(0);
  const [overviewLoading, setOverviewLoading] = useState(true);

  // Books view state
  const [books, setBooks] = useState<Book[]>([]);
  const [booksPageInfo, setBooksPageInfo] = useState<PageInfo | null>(null);
  const [booksLoading, setBooksLoading] = useState(false);
  const [booksError, setBooksError] = useState<string | null>(null);
  const [bookSearchTitle, setBookSearchTitle] = useState('');
  const [debouncedBookTitle, setDebouncedBookTitle] = useState('');
  const [bookSearchId, setBookSearchId] = useState('');
  const [bookDeletedFilter, setBookDeletedFilter] = useState<DeletedFilter>('all');
  const [bookSkip, setBookSkip] = useState(0);
  const [bookTake, setBookTake] = useState(9);
  const [bookViewMode, setBookViewMode] = useState<ViewMode>('grid');

  // Authors view state
  const [authors, setAuthors] = useState<Author[]>([]);
  const [authorsPageInfo, setAuthorsPageInfo] = useState<PageInfo | null>(null);
  const [authorsLoading, setAuthorsLoading] = useState(false);
  const [authorsError, setAuthorsError] = useState<string | null>(null);
  const [authorSearchName, setAuthorSearchName] = useState('');
  const [debouncedAuthorName, setDebouncedAuthorName] = useState('');
  const [authorSearchId, setAuthorSearchId] = useState('');
  const [authorDeletedFilter, setAuthorDeletedFilter] = useState<DeletedFilter>('all');
  const [authorSkip, setAuthorSkip] = useState(0);
  const [authorTake, setAuthorTake] = useState(9);
  const [authorViewMode, setAuthorViewMode] = useState<ViewMode>('grid');

  // Modals & Drawers
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [defaultBookAuthorId, setDefaultBookAuthorId] = useState<number | null>(null);
  const [inspectBookId, setInspectBookId] = useState<number | null>(null);

  const [authorModalOpen, setAuthorModalOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [inspectAuthorId, setInspectAuthorId] = useState<number | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'book'; item: Book }
    | { kind: 'author'; item: Author }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((type: 'success' | 'error', title: string, message?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Debounce search strings
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedBookTitle(bookSearchTitle.trim());
      setBookSkip(0);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [bookSearchTitle]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedAuthorName(authorSearchName.trim());
      setAuthorSkip(0);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [authorSearchName]);

  const fetchReferenceData = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const [booksRes, authorsRes] = await Promise.all([
        booksApi.list({ Take: 100 }),
        authorsApi.list({ Take: 100 }),
      ]);
      const bookList = booksRes.data ?? [];
      const authorList = authorsRes.data ?? [];
      setAllBooks(bookList);
      setAllAuthors(authorList);
      setTotalBooksCount(booksRes.pageInfo?.totalRecords ?? bookList.length);
      setTotalAuthorsCount(authorsRes.pageInfo?.totalRecords ?? authorList.length);
      setApiStatus('connected');
    } catch {
      setApiStatus('offline');
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const fetchBooks = useCallback(async () => {
    setBooksLoading(true);
    setBooksError(null);
    try {
      const parsedId = bookSearchId.trim() ? Number(bookSearchId.trim()) : undefined;
      const res = await booksApi.list({
        Title: debouncedBookTitle || undefined,
        Id: parsedId && !Number.isNaN(parsedId) ? parsedId : undefined,
        IsDeleted: mapDeletedFilter(bookDeletedFilter),
        Skip: bookSkip,
        Take: bookTake,
      });
      setBooks(res.data ?? []);
      setBooksPageInfo(res.pageInfo ?? null);
      setApiStatus('connected');
    } catch (err) {
      setBooksError(err instanceof Error ? err.message : 'Failed to load books.');
      setApiStatus('offline');
    } finally {
      setBooksLoading(false);
    }
  }, [debouncedBookTitle, bookSearchId, bookDeletedFilter, bookSkip, bookTake]);

  const fetchAuthors = useCallback(async () => {
    setAuthorsLoading(true);
    setAuthorsError(null);
    try {
      const parsedId = authorSearchId.trim() ? Number(authorSearchId.trim()) : undefined;
      const res = await authorsApi.list({
        Name: debouncedAuthorName || undefined,
        Id: parsedId && !Number.isNaN(parsedId) ? parsedId : undefined,
        IsDeleted: mapDeletedFilter(authorDeletedFilter),
        Skip: authorSkip,
        Take: authorTake,
      });
      setAuthors(res.data ?? []);
      setAuthorsPageInfo(res.pageInfo ?? null);
      setApiStatus('connected');
    } catch (err) {
      setAuthorsError(err instanceof Error ? err.message : 'Failed to load authors.');
      setApiStatus('offline');
    } finally {
      setAuthorsLoading(false);
    }
  }, [debouncedAuthorName, authorSearchId, authorDeletedFilter, authorSkip, authorTake]);

  useEffect(() => {
    void fetchReferenceData();
  }, [fetchReferenceData]);

  useEffect(() => {
    void fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    void fetchAuthors();
  }, [fetchAuthors]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchReferenceData(), fetchBooks(), fetchAuthors()]);
  }, [fetchReferenceData, fetchBooks, fetchAuthors]);

  const authorsById = useMemo(() => {
    const map = new Map<number, Author>();
    for (const a of allAuthors) map.set(a.id, a);
    for (const a of authors) map.set(a.id, a);
    return map;
  }, [allAuthors, authors]);

  // CRUD handlers
  const handleCreateBook = async (payload: CreateBookDto) => {
    await booksApi.create(payload);
    pushToast('success', 'Book created', `"${payload.title}" was added to the catalog.`);
    await refreshAll();
  };

  const handleUpdateBook = async (payload: UpdateBookDto) => {
    await booksApi.update(payload);
    pushToast('success', 'Book updated', `"${payload.title}" (#${payload.id}) saved.`);
    await refreshAll();
  };

  const handleCreateAuthor = async (payload: CreateAuthorDto) => {
    await authorsApi.create(payload);
    pushToast('success', 'Author created', `"${payload.name}" was added to the directory.`);
    await refreshAll();
  };

  const handleUpdateAuthor = async (payload: UpdateAuthorDto) => {
    await authorsApi.update(payload);
    pushToast('success', 'Author updated', `"${payload.name}" (#${payload.id}) saved.`);
    await refreshAll();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'book') {
        await booksApi.remove(deleteTarget.item.id);
        pushToast(
          'success',
          'Book deleted',
          `"${deleteTarget.item.title || `#${deleteTarget.item.id}`}" removed.`,
        );
      } else {
        await authorsApi.remove(deleteTarget.item.id);
        pushToast(
          'success',
          'Author deleted',
          `"${deleteTarget.item.name || `#${deleteTarget.item.id}`}" removed.`,
        );
      }
      setDeleteTarget(null);
      await refreshAll();
    } catch (err) {
      pushToast(
        'error',
        'Delete failed',
        err instanceof Error ? err.message : 'Unable to complete delete request.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const openAddBook = (authorId: number | null = null) => {
    setEditingBook(null);
    setDefaultBookAuthorId(authorId);
    setBookModalOpen(true);
  };

  const openEditBook = (book: Book) => {
    setEditingBook(book);
    setDefaultBookAuthorId(null);
    setBookModalOpen(true);
  };

  const openAddAuthor = () => {
    setEditingAuthor(null);
    setAuthorModalOpen(true);
  };

  const openEditAuthor = (author: Author) => {
    setEditingAuthor(author);
    setAuthorModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] bg-paper-grid text-[#1F1A17] transition-colors dark:bg-[#14110F] dark:text-[#F4EFE8]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D5] bg-[#FFFDF9]/90 backdrop-blur-md dark:border-[#2E2722] dark:bg-[#181411]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F1A17] text-[#FAF7F2] shadow-xs dark:bg-[#2A231E] dark:ring-1 dark:ring-[#3E342D]">
              <BookMarked className="h-5 w-5 text-[#E8B87D]" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-[#1F1A17] dark:text-[#F4EFE8]">
                Folio &amp; Ink
              </span>
              <span className="block text-[11px] font-medium text-[#7D7369] dark:text-[#9A8E82]">
                BookStore Studio
              </span>
            </div>
          </button>

          {/* Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="order-3 flex w-full items-center gap-1 rounded-2xl border border-[#E5DDD2] bg-[#F5EFE6] p-1 sm:order-2 sm:w-auto dark:border-[#352D27] dark:bg-[#221C18]"
          >
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-1.5 text-sm font-semibold transition-all sm:flex-initial ${
                activeTab === 'overview'
                  ? 'bg-white text-[#1F1A17] shadow-2xs dark:bg-[#352C26] dark:text-[#F4EFE8]'
                  : 'text-[#6E655D] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:text-[#F4EFE8]'
              }`}
            >
              <Compass className="h-4 w-4" />
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('books')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-1.5 text-sm font-semibold transition-all sm:flex-initial ${
                activeTab === 'books'
                  ? 'bg-white text-[#1F1A17] shadow-2xs dark:bg-[#352C26] dark:text-[#F4EFE8]'
                  : 'text-[#6E655D] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:text-[#F4EFE8]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Books
              <span className="rounded-full bg-[#EFE7DB] px-2 py-0.5 font-mono-code text-[10px] text-[#5A5149] dark:bg-[#2A231E] dark:text-[#C5B9AD]">
                {totalBooksCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('authors')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-1.5 text-sm font-semibold transition-all sm:flex-initial ${
                activeTab === 'authors'
                  ? 'bg-white text-[#1F1A17] shadow-2xs dark:bg-[#352C26] dark:text-[#F4EFE8]'
                  : 'text-[#6E655D] hover:text-[#1F1A17] dark:text-[#A99D91] dark:hover:text-[#F4EFE8]'
              }`}
            >
              <Users className="h-4 w-4" />
              Authors
              <span className="rounded-full bg-[#EFE7DB] px-2 py-0.5 font-mono-code text-[10px] text-[#5A5149] dark:bg-[#2A231E] dark:text-[#C5B9AD]">
                {totalAuthorsCount}
              </span>
            </button>
          </nav>

          {/* API Status, Theme Toggle & Swagger Link */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                apiStatus === 'connected'
                  ? 'border-[#2E6F5E]/25 bg-[#2E6F5E]/10 text-[#225447] dark:border-[#4EA38B]/35 dark:bg-[#4EA38B]/15 dark:text-[#7FD1B9]'
                  : apiStatus === 'offline'
                    ? 'border-[#C2593F]/30 bg-[#C2593F]/10 text-[#9C3F28] dark:border-[#E07155]/35 dark:bg-[#E07155]/15 dark:text-[#F39F8A]'
                    : 'border-[#DDD4C7] bg-white text-[#6E655D] dark:border-[#3A312B] dark:bg-[#221C18] dark:text-[#A99D91]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === 'connected'
                    ? 'bg-[#2E6F5E] dark:bg-[#68C1A8]'
                    : apiStatus === 'offline'
                      ? 'bg-[#C2593F] dark:bg-[#E07155]'
                      : 'animate-pulse bg-[#B45309] dark:bg-[#E8B87D]'
                }`}
              />
              {apiStatus === 'connected'
                ? 'API Connected'
                : apiStatus === 'offline'
                  ? 'API Unreachable'
                  : 'Connecting...'}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#DED5C8] bg-white text-[#4A433D] transition-colors hover:bg-[#F5EFE6] hover:text-[#1F1A17] dark:border-[#3A312B] dark:bg-[#221C18] dark:text-[#E8B87D] dark:hover:bg-[#2F2722]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <a
              href="https://localhost:7090/swagger/index.html"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-xl border border-[#DED5C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A433D] transition-colors hover:bg-[#F5EFE6] md:inline-flex dark:border-[#3A312B] dark:bg-[#221C18] dark:text-[#DFD5CA] dark:hover:bg-[#2F2722]"
            >
              Swagger
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {apiStatus === 'offline' && (
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#C2593F]/35 bg-[#FFF5F2] p-4 text-sm text-[#8F3520] sm:flex-row sm:items-center dark:border-[#E07155]/40 dark:bg-[#2D1A16] dark:text-[#F39F8A]">
            <div>
              <strong className="font-semibold">
                Cannot reach BookStore API at https://localhost:7090.
              </strong>{' '}
              Ensure your backend server is running, then click retry.
            </div>
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="shrink-0 rounded-xl bg-[#C2593F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#A94830]"
            >
              Retry Connection
            </button>
          </div>
        )}

        {activeTab === 'overview' && (
          <CatalogOverview
            books={allBooks}
            authors={allAuthors}
            totalBooks={totalBooksCount}
            totalAuthors={totalAuthorsCount}
            loading={overviewLoading}
            authorsById={authorsById}
            onNavigate={(tab) => setActiveTab(tab)}
            onAddBook={() => openAddBook()}
            onAddAuthor={openAddAuthor}
            onSelectBook={(id) => setInspectBookId(id)}
            onSelectAuthor={(id) => setInspectAuthorId(id)}
          />
        )}

        {activeTab === 'books' && (
          <BooksView
            books={books}
            pageInfo={booksPageInfo}
            loading={booksLoading}
            error={booksError}
            authorsById={authorsById}
            searchTitle={bookSearchTitle}
            searchId={bookSearchId}
            deletedFilter={bookDeletedFilter}
            skip={bookSkip}
            take={bookTake}
            viewMode={bookViewMode}
            onSearchTitleChange={setBookSearchTitle}
            onSearchIdChange={(val) => {
              setBookSearchId(val);
              setBookSkip(0);
            }}
            onDeletedFilterChange={(val) => {
              setBookDeletedFilter(val);
              setBookSkip(0);
            }}
            onViewModeChange={setBookViewMode}
            onPageChange={setBookSkip}
            onPageSizeChange={(nextTake) => {
              setBookTake(nextTake);
              setBookSkip(0);
            }}
            onRefresh={() => void refreshAll()}
            onAddBook={() => openAddBook()}
            onViewBook={(id) => setInspectBookId(id)}
            onEditBook={openEditBook}
            onDeleteBook={(book) => setDeleteTarget({ kind: 'book', item: book })}
            onSelectAuthor={(id) => setInspectAuthorId(id)}
          />
        )}

        {activeTab === 'authors' && (
          <AuthorsView
            authors={authors}
            pageInfo={authorsPageInfo}
            loading={authorsLoading}
            error={authorsError}
            searchName={authorSearchName}
            searchId={authorSearchId}
            deletedFilter={authorDeletedFilter}
            skip={authorSkip}
            take={authorTake}
            viewMode={authorViewMode}
            onSearchNameChange={setAuthorSearchName}
            onSearchIdChange={(val) => {
              setAuthorSearchId(val);
              setAuthorSkip(0);
            }}
            onDeletedFilterChange={(val) => {
              setAuthorDeletedFilter(val);
              setAuthorSkip(0);
            }}
            onViewModeChange={setAuthorViewMode}
            onPageChange={setAuthorSkip}
            onPageSizeChange={(nextTake) => {
              setAuthorTake(nextTake);
              setAuthorSkip(0);
            }}
            onRefresh={() => void refreshAll()}
            onAddAuthor={openAddAuthor}
            onViewAuthor={(id) => setInspectAuthorId(id)}
            onEditAuthor={openEditAuthor}
            onDeleteAuthor={(author) => setDeleteTarget({ kind: 'author', item: author })}
            onAddBookForAuthor={(authorId) => openAddBook(authorId)}
          />
        )}
      </main>

      {/* Modals & Drawers */}
      <BookFormModal
        open={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        book={editingBook}
        defaultAuthorId={defaultBookAuthorId}
        authors={allAuthors}
        onSubmitCreate={handleCreateBook}
        onSubmitUpdate={handleUpdateBook}
      />

      <AuthorFormModal
        open={authorModalOpen}
        onClose={() => setAuthorModalOpen(false)}
        author={editingAuthor}
        books={allBooks}
        onSubmitCreate={handleCreateAuthor}
        onSubmitUpdate={handleUpdateAuthor}
      />

      <BookDetailDrawer
        bookId={inspectBookId}
        onClose={() => setInspectBookId(null)}
        authorsById={authorsById}
        onEdit={openEditBook}
        onDelete={(book) => setDeleteTarget({ kind: 'book', item: book })}
        onSelectAuthor={(id) => setInspectAuthorId(id)}
      />

      <AuthorDetailDrawer
        authorId={inspectAuthorId}
        onClose={() => setInspectAuthorId(null)}
        onEdit={openEditAuthor}
        onDelete={(author) => setDeleteTarget({ kind: 'author', item: author })}
        onSelectBook={(id) => setInspectBookId(id)}
        onAddBookForAuthor={(authorId) => openAddBook(authorId)}
      />

      <ConfirmDeleteModal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        entityLabel={deleteTarget?.kind === 'book' ? 'Book' : 'Author'}
        itemName={
          deleteTarget?.kind === 'book'
            ? deleteTarget.item.title || `Book #${deleteTarget.item.id}`
            : deleteTarget?.kind === 'author'
              ? deleteTarget.item.name || `Author #${deleteTarget.item.id}`
              : ''
        }
        itemId={deleteTarget?.item.id}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
