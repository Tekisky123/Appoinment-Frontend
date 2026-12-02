import React, { useState, useEffect, useCallback } from 'react';
import { HistoryFilters } from '../../components/admin/HistoryFilters';
import { HistoryTable } from '../../components/admin/HistoryTable';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { historyService } from '../../api';

export const History = () => {
  const { history: contextHistory, officeCode } = useQueue();
  const { t, language } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [records, setRecords] = useState(contextHistory || []);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFilteredHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await historyService.getHistory(
        {
          search: searchQuery.trim() || undefined,
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          limit: 200
        },
        officeCode
      );
      if (res && res.success && Array.isArray(res.history)) {
        setRecords(res.history);
      }
    } catch (_) {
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
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 font-devanagari">
            {t('historyTitle')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'mr'
              ? 'पूर्ण, नाकारलेल्या व मुदत संपलेल्या सर्व भेटींच्या अधिकृत नोंदी'
              : 'Audit log of all completed, rejected, and expired appointments'}
          </p>
        </div>

        <div className="self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-2">
          {isLoading && (
            <span className="w-3 h-3 border-2 border-gov-700 border-t-transparent rounded-full animate-spin" />
          )}
          <span className="text-xs font-semibold text-slate-700 tabular-nums">
            {records.length} {language === 'mr' ? 'नोंदी' : 'Records'}
          </span>
        </div>
      </div>

      {/* Filters */}
      <HistoryFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        onExportCsv={handleExportCsv}
        totalCount={records.length}
      />

      {/* Table */}
      <HistoryTable records={records} />
    </div>
  );
};

export default History;
