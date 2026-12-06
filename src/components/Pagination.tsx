import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageInfo } from '../types/api';

interface PaginationProps {
  pageInfo: PageInfo | null;
  currentSkip: number;
  pageSize: number;
  itemCount: number;
  onPageChange: (nextSkip: number) => void;
  onPageSizeChange: (nextTake: number) => void;
}

export function Pagination({
  pageInfo,
  currentSkip,
  pageSize,
  itemCount,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const totalRecords = pageInfo?.totalRecords ?? currentSkip + itemCount;
  const totalPages = pageInfo?.totalPages ?? Math.max(1, Math.ceil(totalRecords / pageSize));
  const currentPage = pageInfo?.pageNumber ?? Math.floor(currentSkip / pageSize) + 1;

  const start = totalRecords === 0 ? 0 : currentSkip + 1;
  const end = Math.min(currentSkip + itemCount, totalRecords);

  const canPrev = currentSkip > 0;
  const canNext = currentPage < totalPages;

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E7E0D5] bg-white px-4 py-3 sm:flex-row dark:border-[#352D27] dark:bg-[#1D1815]">
      <div className="flex items-center gap-3 text-xs text-[#6E655D] dark:text-[#A99D91]">
        <span>
          Showing{' '}
          <strong className="font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            {start}–{end}
          </strong>{' '}
          of{' '}
          <strong className="font-semibold text-[#1F1A17] dark:text-[#F4EFE8]">
            {totalRecords}
          </strong>{' '}
          records
        </span>
        <span className="text-[#D6CCC0] dark:text-[#3A312B]">|</span>
        <label className="inline-flex items-center gap-1.5">
          <span>Per page:</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-lg border border-[#DED5C8] bg-[#FAF7F2] px-2 py-1 text-xs font-medium text-[#1F1A17] focus:border-[#C2593F] focus:outline-none dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#F4EFE8]"
          >
            {[6, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange(Math.max(0, currentSkip - pageSize))}
          className="inline-flex items-center gap-1 rounded-xl border border-[#DED5C8] bg-white px-3 py-1.5 text-xs font-medium text-[#4A433D] transition-colors hover:bg-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#DFD5CA] dark:hover:bg-[#312924]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="px-2 text-xs font-medium text-[#5A5149] dark:text-[#B5A99D]">
          Page {currentPage} of {Math.max(1, totalPages)}
        </span>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange(currentSkip + pageSize)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#DED5C8] bg-white px-3 py-1.5 text-xs font-medium text-[#4A433D] transition-colors hover:bg-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A312B] dark:bg-[#26201C] dark:text-[#DFD5CA] dark:hover:bg-[#312924]"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
