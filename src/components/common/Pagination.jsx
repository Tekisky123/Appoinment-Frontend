import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  className = ''
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize || totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (safePage > 3) pages.push('ellipsis-start');

    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    if (safePage < totalPages - 2) pages.push('ellipsis-end');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div
      dir="ltr"
      className={`flex items-center justify-between gap-2 pt-3 border-t border-slate-100 ${className}`}
    >
      <span className="text-xs font-medium text-slate-500 tabular-nums">
        {startItem}–{endItem} / {totalItems}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="min-h-[36px] min-w-[36px] px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Mobile compact page indicator */}
        <span className="sm:hidden px-2.5 text-xs font-semibold text-slate-700 tabular-nums">
          {safePage} / {totalPages}
        </span>

        {/* Desktop page numbers */}
        <div className="hidden sm:flex items-center gap-1">
          {getPageNumbers().map((entry, idx) =>
            typeof entry === 'number' ? (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                className={`min-h-[34px] min-w-[34px] px-2 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  entry === safePage
                    ? 'bg-gov-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                {entry}
              </button>
            ) : (
              <span key={`${entry}-${idx}`} className="px-1 text-xs text-slate-400">
                …
              </span>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="min-h-[36px] min-w-[36px] px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
