import React from 'react';
import { Phone, MapPin, CheckCircle2, XCircle, AlertCircle, FileText, CalendarClock } from 'lucide-react';
import { formatDateTime } from '../../utils/timeUtils';
import { useLanguage } from '../../context/LanguageContext';

export const HistoryTable = ({ records }) => {
  const { t, language } = useLanguage();

  if (!records || records.length === 0) {
    return (
      <div className="bg-white rounded-md border border-slate-300 p-8 sm:p-10 text-center text-slate-700">
        <FileText className="w-10 h-10 mx-auto text-slate-400 mb-2" aria-hidden="true" />
        <p className="text-base font-bold text-slate-900">{t('noHistoryRecords')}</p>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">तपासण्यासाठी फिल्टर किंवा शोध शब्द बदलून पहा.</p>
      </div>
    );
  }

  const renderStatusBadge = (status) => {
    if (status === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>{t('statusCompleted')}</span>
        </span>
      );
    }
    if (status === 'RESCHEDULED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-950 border border-amber-400">
          <CalendarClock className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
          <span>पुनर्नियोजित (Rescheduled)</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-red-50 text-red-900 border border-red-300">
        <XCircle className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
        <span>{t('statusRejected')}</span>
      </span>
    );
  };

  return (
    <>
      {/* 1. MOBILE CARD VIEW (Hidden on md and above) */}
      <div className="md:hidden space-y-3">
        {records.map((item) => {
          const isCompleted = item.status === 'COMPLETED';
          const isRescheduled = item.status === 'RESCHEDULED';

          return (
            <article
              key={item.id}
              className="bg-white rounded-md border border-slate-300 p-3.5 space-y-2.5"
            >
              {/* Header: ID, Original Token & Status Badge */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                    {item.id}
                  </span>
                  {item.originalQueuePosition && (
                    <span className="text-xs font-semibold text-slate-700">
                      Orig #{item.originalQueuePosition}
                    </span>
                  )}
                </div>

                {renderStatusBadge(item.status)}
              </div>

              {/* Applicant Name & Mobile */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug font-devanagari">
                    {item.applicantName}
                  </h4>
                  <div className="flex items-center gap-1 text-xs text-slate-700 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" aria-hidden="true" />
                    <span>{item.location}</span>
                  </div>
                </div>

                <a
                  href={`tel:${item.mobileNumber}`}
                  className="text-xs font-semibold font-mono text-slate-900 bg-slate-100 border border-slate-300 px-2.5 py-1.5 rounded flex items-center gap-1 whitespace-nowrap"
                >
                  <Phone className="w-3 h-3 text-slate-700" aria-hidden="true" />
                  <span>{item.mobileNumber}</span>
                </a>
              </div>

              {/* Optional Details: School & Designation */}
              {(item.schoolName || item.designation) && (
                <div className="flex items-center gap-2 flex-wrap text-xs text-slate-800 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded">
                  {item.schoolName && (
                    <span>
                      <strong>शाळा:</strong> {item.schoolName}
                    </span>
                  )}
                  {item.schoolName && item.designation && <span className="text-slate-400">|</span>}
                  {item.designation && (
                    <span>
                      <strong>पद:</strong> {item.designation}
                    </span>
                  )}
                </div>
              )}

              {/* Reason */}
              <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-xs sm:text-sm">
                <span className="font-semibold text-slate-700">{t('reasonPurpose')}: </span>
                <span className="font-medium text-slate-900">{item.reason}</span>
              </div>

              {/* Reschedule Info */}
              {isRescheduled && (
                <div className="p-2.5 rounded bg-amber-50 border border-amber-300 text-xs text-slate-900 space-y-1">
                  <div className="flex items-center gap-1 font-bold text-amber-950">
                    <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>पुढील भेटीची तारीख: {item.rescheduledToDate || 'उद्या'}</span>
                  </div>
                  {item.rescheduleMessage && (
                    <p className="text-xs text-slate-800 leading-relaxed font-devanagari">
                      "{item.rescheduleMessage}"
                    </p>
                  )}
                </div>
              )}

              {/* Rejection reason */}
              {item.rejectionReason && (
                <div className="p-2.5 rounded bg-red-50 border border-red-300 text-xs text-red-900">
                  <span className="font-bold flex items-center gap-1 mb-0.5">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    {t('rejectionReason')}:
                  </span>
                  <p className="leading-relaxed">{item.rejectionReason}</p>
                </div>
              )}

              {item.adminRemarks && (
                <div className="p-2.5 rounded bg-emerald-50 border border-emerald-300 text-xs text-emerald-950">
                  <span className="font-bold block mb-0.5">प्रशासकीय शेरा (Remarks):</span>
                  <p className="leading-relaxed">{item.adminRemarks}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="pt-2 flex flex-wrap items-center justify-between text-[11px] text-slate-700 border-t border-slate-200 gap-1">
                <div>
                  <span className="text-slate-600">नोंदणी: </span>
                  <span className="font-semibold">{formatDateTime(item.submittedAt, language)}</span>
                </div>
                <div>
                  <span className="text-slate-600">
                    {isCompleted ? 'पूर्ण: ' : isRescheduled ? 'पुनर्नियोजित: ' : 'नाकारले: '}
                  </span>
                  <span className="font-semibold">
                    {formatDateTime(item.completedAt || item.rescheduledAt || item.rejectedAt, language)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* 2. TABLET & DESKTOP DATA TABLE (Visible on md and above) */}
      <div className="hidden md:block bg-white rounded-md border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-800 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">ID & Token</th>
                <th className="py-3 px-4">{t('applicantName')}</th>
                <th className="py-3 px-4">{t('reasonPurpose')}</th>
                <th className="py-3 px-4">{t('sourceLocation')}</th>
                <th className="py-3 px-4">{t('finalStatus')}</th>
                <th className="py-3 px-4">Submitted At</th>
                <th className="py-3 px-4">Action / Resolved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {records.map((item) => {
                const isRescheduled = item.status === 'RESCHEDULED';

                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">{item.id}</div>
                      {item.originalQueuePosition && (
                        <div className="text-[11px] text-slate-600">Orig #{item.originalQueuePosition}</div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 font-devanagari">{item.applicantName}</div>
                      {(item.schoolName || item.designation) && (
                        <div className="text-xs text-slate-700 font-medium">
                          {item.schoolName && <span>{item.schoolName}</span>}
                          {item.schoolName && item.designation && <span> | </span>}
                          {item.designation && <span>{item.designation}</span>}
                        </div>
                      )}
                      <a
                        href={`tel:${item.mobileNumber}`}
                        className="text-xs font-mono text-slate-800 hover:underline inline-flex items-center gap-1 mt-0.5"
                      >
                        <Phone className="w-3 h-3 text-slate-600" aria-hidden="true" />
                        <span>{item.mobileNumber}</span>
                      </a>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-medium text-slate-900 line-clamp-2">{item.reason}</div>
                      {isRescheduled && (
                        <div className="text-xs text-amber-950 bg-amber-50 p-1.5 rounded border border-amber-300 mt-1 font-medium">
                          <div><strong>पुढील तारीख:</strong> {item.rescheduledToDate || 'उद्या'}</div>
                          {item.rescheduleMessage && <div className="line-clamp-1">"{item.rescheduleMessage}"</div>}
                        </div>
                      )}
                      {item.rejectionReason && (
                        <div className="text-xs text-red-800 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                          <span className="line-clamp-1">{item.rejectionReason}</span>
                        </div>
                      )}
                      {item.adminRemarks && (
                        <div className="text-xs text-emerald-900 mt-1 line-clamp-1">
                          शेरा: {item.adminRemarks}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-slate-800">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" aria-hidden="true" />
                        <span>{item.location}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {renderStatusBadge(item.status)}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-700">
                      {formatDateTime(item.submittedAt, language)}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold text-slate-900">
                      {formatDateTime(item.completedAt || item.rescheduledAt || item.rejectedAt, language)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
