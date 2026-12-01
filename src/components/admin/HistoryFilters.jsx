import React from 'react';
import { Search, Download } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const HistoryFilters = ({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  onExportCsv,
  totalCount,
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 lg:max-w-md">
          <Search className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            aria-label={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm bg-white border border-slate-400 rounded focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none text-slate-900 placeholder:text-slate-500"
          />
        </div>

        {/* Filter Tabs & Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-2.5">
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter by appointment status">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`min-h-[40px] px-3 py-1.5 rounded border text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {t('filterAll')}
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('COMPLETED')}
              className={`min-h-[40px] px-3 py-1.5 rounded border text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'COMPLETED'
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {t('filterCompleted')}
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('REJECTED')}
              className={`min-h-[40px] px-3 py-1.5 rounded border text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'REJECTED'
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {t('filterRejected')}
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('RESCHEDULED')}
              className={`min-h-[40px] px-3 py-1.5 rounded border text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'RESCHEDULED'
                  ? 'bg-amber-700 text-white border-amber-700'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              पुनर्नियोजित (Rescheduled)
            </button>
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={totalCount === 0}
            className="min-h-[40px] px-3.5 py-2 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-slate-700" aria-hidden="true" />
            <span>{t('exportCsv')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
