import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { HistoryFilters } from '../../components/admin/HistoryFilters';
import { HistoryTable } from '../../components/admin/HistoryTable';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { historyService } from '../../api';

export const History = () => {
  const { history: contextHistory, officeCode } = useQueue();
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [records, setRecords] = useState(contextHistory || []);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch filtered records from backend with Axios historyService
  const fetchFilteredHistory = useCallback(async (search, status) => {
    setIsLoading(true);
    try {
      const res = await historyService.getHistory(
        {
          search: search.trim() || undefined,
          status: status !== 'ALL' ? status : undefined
        },
        officeCode
      );
      if (res && res.success && Array.isArray(res.history)) {
        setRecords(res.history);
      }
    } catch (err) {
      console.warn('[History] Axios fetch notice (using cache):', err.message);
      // In-memory fallback
      setRecords(
        contextHistory.filter((item) => {
          if (status !== 'ALL' && item.status !== status) return false;
          if (search.trim()) {
            const q = search.toLowerCase().trim();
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
  }, [contextHistory, officeCode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFilteredHistory(searchQuery, statusFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, fetchFilteredHistory]);

  // Sync when context history updates
  useEffect(() => {
    if (!searchQuery && statusFilter === 'ALL') {
      setRecords(contextHistory);
    }
  }, [contextHistory, searchQuery, statusFilter]);

  // CSV Export utility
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
      'Completed/Rejected At',
      'Reason / Remarks',
    ];

    const rows = records.map((item) => [
      item.id,
      `"${item.applicantName?.replace(/"/g, '""') || ''}"`,
      item.mobileNumber,
      `"${item.reason?.replace(/"/g, '""') || ''}"`,
      `"${item.location?.replace(/"/g, '""') || ''}"`,
      item.originalQueuePosition || '',
      item.status,
      item.submittedAt || '',
      item.completedAt || item.rejectedAt || '',
      `"${(item.rejectionReason || item.adminRemarks || '')?.replace(/"/g, '""')}"`,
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
    <div className="space-y-4 sm:space-y-6">
      {/* Title & Stats Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-xl font-bold text-slate-800 font-devanagari">
            {t('historyTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            पूर्ण व नाकारलेल्या सर्व भेटींच्या अधिकृत नोंदी (Audit Trail)
          </p>
        </div>

        <div className="self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 flex items-center gap-2">
          {isLoading && (
            <span className="w-2 h-2 rounded-full bg-gov-700 animate-ping" />
          )}
          <span className="text-xs font-bold text-slate-700">
            एकूण {records.length} नोंदी (Filtered Records)
          </span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <HistoryFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        onExportCsv={handleExportCsv}
        totalCount={records.length}
      />

      {/* History Records (Cards on mobile, Data Table on tablet/desktop) */}
      <HistoryTable records={records} />
    </div>
  );
};

export default History;
