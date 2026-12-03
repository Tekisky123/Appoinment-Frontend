import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarClock,
  FileText,
  X
} from 'lucide-react';
import { formatDateTime } from '../../utils/timeUtils';
import { useLanguage } from '../../context/LanguageContext';
import { getReasonLabel } from '../../data/nandedOptions';

export const HistoryTable = ({ records }) => {
  const { t, language, isRtl } = useLanguage();
  const [selectedRecord, setSelectedRecord] = useState(null);

  if (!records || records.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 text-center text-slate-500 shadow-gov">
        <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
        <p className="text-sm font-semibold text-slate-700">{t('noHistoryRecords')}</p>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    if (status === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          {t('statusCompleted')}
        </span>
      );
    }
    if (status === 'RESCHEDULED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
          <CalendarClock className="w-3 h-3" />
          {t('statusRescheduled')}
        </span>
      );
    }
    if (status === 'EXPIRED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
          <Clock className="w-3 h-3" />
          {t('statusExpired')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3 h-3" />
        {t('statusRejected')}
      </span>
    );
  };

  return (
    <>
      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {records.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedRecord(item)}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-gov space-y-2.5 cursor-pointer hover:border-slate-300"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="text-xs font-mono font-bold text-gov-900 bg-slate-100 px-2 py-0.5 rounded truncate"
                >
                  {item.id}
                </span>
                {item.originalQueuePosition && (
                  <span dir="ltr" className="text-[11px] text-slate-400 tabular-nums">
                    #{item.originalQueuePosition}
                  </span>
                )}
              </div>
              {getStatusBadge(item.status)}
            </div>

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {item.applicantName}
                </h4>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{item.location}</span>
                </p>
              </div>
              <span dir="ltr" className="text-xs font-mono text-gov-700 flex-shrink-0">
                {item.mobileNumber}
              </span>
            </div>

            <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
              {getReasonLabel(item.reason, language)}
            </p>

            {(item.rejectionReason || item.adminRemarks) && (
              <p className="text-[11px] text-slate-600 line-clamp-2">
                {item.rejectionReason || item.adminRemarks}
              </p>
            )}

            <div
              dir="ltr"
              className="pt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-100 tabular-nums"
            >
              <span>{formatDateTime(item.submittedAt, language)}</span>
              <span>
                {formatDateTime(
                  item.completedAt || item.rejectedAt || item.rescheduledAt || item.expiredAt,
                  language
                )}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Data Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-gov overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full text-xs sm:text-sm border-collapse ${isRtl ? 'text-right' : 'text-left'}`}>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-xs">
                <th className="py-3 px-4">{t('appointmentIdLabel')}</th>
                <th className="py-3 px-4">{t('applicantName')}</th>
                <th className="py-3 px-4">{t('reasonPurpose')}</th>
                <th className="py-3 px-4">{t('sourceLocation')}</th>
                <th className="py-3 px-4">{t('finalStatus')}</th>
                <th className="py-3 px-4">{t('submissionTime')}</th>
                <th className="py-3 px-4">{t('resolvedAtLabel')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {records.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedRecord(item)}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div dir="ltr" className="font-mono font-semibold text-gov-900 text-xs inline-block">
                      {item.id}
                    </div>
                    {item.originalQueuePosition && (
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        {t('origPosLabel')} #{item.originalQueuePosition}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 text-xs sm:text-sm">
                      {item.applicantName}
                    </div>
                    <div dir="ltr" className="text-xs font-mono text-slate-500 inline-flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{item.mobileNumber}</span>
                    </div>
                  </td>

                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-medium text-slate-800 text-xs line-clamp-2">
                      {getReasonLabel(item.reason, language)}
                    </div>
                    {item.rejectionReason && (
                      <div className="text-[11px] text-rose-600 mt-0.5 line-clamp-1">
                        {item.rejectionReason}
                      </div>
                    )}
                    {item.adminRemarks && (
                      <div className="text-[11px] text-emerald-700 mt-0.5 line-clamp-1">
                        {item.adminRemarks}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-600">
                    {item.location}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">{getStatusBadge(item.status)}</td>

                  <td dir="ltr" className="py-3 px-4 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                    {formatDateTime(item.submittedAt, language)}
                  </td>

                  <td dir="ltr" className="py-3 px-4 whitespace-nowrap text-xs text-slate-700 tabular-nums">
                    {formatDateTime(
                      item.completedAt || item.rejectedAt || item.rescheduledAt || item.expiredAt,
                      language
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold text-gov-900 bg-white border border-slate-200 px-2 py-0.5 rounded"
                >
                  {selectedRecord.id}
                </span>
                {getStatusBadge(selectedRecord.status)}
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close"
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm max-h-[80vh] overflow-y-auto">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedRecord.applicantName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  <span dir="ltr">{selectedRecord.mobileNumber}</span> • {selectedRecord.location}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-semibold text-slate-800">
                  {getReasonLabel(selectedRecord.reason, language)}
                </p>
                {(selectedRecord.details || selectedRecord.issueDetails) && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedRecord.details || selectedRecord.issueDetails}
                  </p>
                )}
              </div>

              {selectedRecord.rejectionReason && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  <span className="font-semibold block mb-0.5">{t('rejectionReason')}</span>
                  <span>{selectedRecord.rejectionReason}</span>
                </div>
              )}

              {Array.isArray(selectedRecord.internalRemarks) &&
                selectedRecord.internalRemarks.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 block">
                      {t('internalRemarksTitle')}
                    </span>
                    <div className="space-y-1.5">
                      {selectedRecord.internalRemarks.map((rem, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                        >
                          <p className="text-slate-800">{rem.text}</p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            {rem.author} •{' '}
                            <span dir="ltr">{formatDateTime(rem.timestamp, language)}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block">{t('submissionTime')}</span>
                  <span dir="ltr" className="font-medium text-slate-700 tabular-nums inline-block">
                    {formatDateTime(selectedRecord.submittedAt, language)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{t('resolvedAtLabel')}</span>
                  <span dir="ltr" className="font-medium text-slate-700 tabular-nums inline-block">
                    {formatDateTime(
                      selectedRecord.completedAt ||
                        selectedRecord.rejectedAt ||
                        selectedRecord.rescheduledAt ||
                        selectedRecord.expiredAt,
                      language
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
