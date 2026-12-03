import React from 'react';
import { Search, Download, Calendar } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const HistoryFilters = ({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onExportCsv,
  totalCount
}) => {
  const { t } = useLanguage();

  const tabs = [
    { key: 'ALL', label: t('filterAll') },
    { key: 'COMPLETED', label: t('filterCompleted') },
    { key: 'REJECTED', label: t('filterRejected') },
    { key: 'RESCHEDULED', label: t('filterRescheduled') },
    { key: 'EXPIRED', label: t('filterExpired') }
  ];

  return (
    <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-gov space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none text-slate-800 placeholder-slate-400 transition-colors"
          />
        </div>

        {/* Status Tabs + CSV */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
          <div className="overflow-x-auto no-scrollbar max-w-full">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70 whitespace-nowrap">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === tab.key
                      ? 'bg-white text-gov-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={totalCount === 0}
            onClick={onExportCsv}
            className="min-h-[42px] px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer flex-shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-gov-700" />
            <span>{t('exportCsv')}</span>
          </button>
        </div>
      </div>

      {/* Date Range Row */}
      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>{t('dateRangeLabel')}</span>
        </span>
        <input
          type="date"
          dir="ltr"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="min-h-[38px] px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-700 outline-none focus:border-gov-700"
        />
        <span className="text-slate-400">–</span>
        <input
          type="date"
          dir="ltr"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="min-h-[38px] px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-700 outline-none focus:border-gov-700"
        />
        {(startDate || endDate) && (
          <button
            type="button"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
            className="min-h-[36px] px-2 text-xs font-medium text-gov-700 hover:underline cursor-pointer"
          >
            {t('clearDatesBtn')}
          </button>
        )}
      </div>
    </div>
  );
};
