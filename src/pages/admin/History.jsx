import React, { useState, useEffect, useCallback } from 'react';
import { HistoryFilters } from '../../components/admin/HistoryFilters';
import { HistoryTable } from '../../components/admin/HistoryTable';
import { Pagination } from '../../components/common/Pagination';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { historyService } from '../../api';

const HISTORY_PAGE_SIZE = 10;

export const History = () => {
  const { history: contextHistory, officeCode } = useQueue();
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [records, setRecords] = useState(contextHistory || []);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  const handleStartDateChange = (val) => {
    setStartDate(val);
    setCurrentPage(1);
  };

  const handleEndDateChange = (val) => {
    setEndDate(val);
    setCurrentPage(1);
  };

  const fetchFilteredHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await historyService.getHistory(
        {
          search: searchQuery.trim() || undefined,
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          limit: 500
        },
        officeCode
      );
      if (res && res.success && Array.isArray(res.history)) {
        setRecords(res.history);
      }
    } catch {
      setRecords(
        contextHistory.filter((item) => {
          if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
          if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            return (
              item.applicantName?.toLowerCase().includes(q) ||
              item.mobileNumber?.includes(q) ||
              item.id?.toLowerCase().includes(q) ||
              item.location?.toLowerCase().includes(q) ||
              item.reason?.toLowerCase().includes(q)
            );
          }
          return true;
        })
      );
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter, startDate, endDate, officeCode, contextHistory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFilteredHistory();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchFilteredHistory]);

  const totalPages = Math.max(1, Math.ceil(records.length / HISTORY_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRecords = records.slice(
    (safePage - 1) * HISTORY_PAGE_SIZE,
    safePage * HISTORY_PAGE_SIZE
  );

  const handleExportCsv = () => {
    if (records.length === 0) return;

    const headers = [
      'Appointment ID',
      'Applicant Name',
      'Mobile Number',
      'Reason',
      'Location',
      'Original Queue No',
      'Status',
      'Submitted At',
      'Resolved At',
      'Remarks / Rejection Reason'
    ];

    const rows = records.map((item) => [
      item.id,
      `"${(item.applicantName || '').replace(/"/g, '""')}"`,
      item.mobileNumber,
      `"${(item.reason || '').replace(/"/g, '""')}"`,
      `"${(item.location || '').replace(/"/g, '""')}"`,
      item.originalQueuePosition || '',
      item.status,
      item.submittedAt || '',
      item.completedAt || item.rejectedAt || item.expiredAt || '',
      `"${(item.rejectionReason || item.adminRemarks || '').replace(/"/g, '""')}"`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `zp_ceo_appointment_history_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t('historyTitle')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t('historySubtitle')}</p>
        </div>

        <div className="self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-2">
          {isLoading && (
            <span className="w-3 h-3 border-2 border-gov-700 border-t-transparent rounded-full animate-spin" />
          )}
          <span className="text-xs font-semibold text-slate-700 tabular-nums">
            {records.length} {t('recordsUnit')}
          </span>
        </div>
      </div>

      {/* Filters */}
      <HistoryFilters
        searchQuery={searchQuery}
        setSearchQuery={handleSearchChange}
        statusFilter={statusFilter}
        setStatusFilter={handleStatusChange}
        startDate={startDate}
        setStartDate={handleStartDateChange}
        endDate={endDate}
        setEndDate={handleEndDateChange}
        onExportCsv={handleExportCsv}
        totalCount={records.length}
      />

      {/* Table + Pagination */}
      <HistoryTable records={paginatedRecords} />

      {records.length > HISTORY_PAGE_SIZE && (
        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-gov">
          <Pagination
            currentPage={safePage}
            totalItems={records.length}
            pageSize={HISTORY_PAGE_SIZE}
            onPageChange={setCurrentPage}
            className="border-t-0 pt-0"
          />
        </div>
      )}
    </div>
  );
};

export default History;
