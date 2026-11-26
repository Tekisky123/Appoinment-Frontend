import React from 'react';
import { Phone, MapPin, CheckCircle2, XCircle, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import { formatDateTime } from '../../utils/timeUtils';
import { useLanguage } from '../../context/LanguageContext';

export const HistoryTable = ({ records }) => {
  const { t, language } = useLanguage();

  if (!records || records.length === 0) {
    return (
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-8 sm:p-12 text-center text-slate-500 shadow-sm">
        <FileText className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-slate-300 mb-2" />
        <p className="text-sm sm:text-base font-semibold text-slate-700">{t('noHistoryRecords')}</p>
        <p className="text-xs text-slate-400 mt-1">तपासण्यासाठी फिल्टर किंवा शोध शब्द बदलून पहा.</p>
      </div>
    );
  }

  return (
    <>
      {/* 1. MOBILE CARD VIEW (Hidden on md and above) */}
      <div className="md:hidden space-y-3">
        {records.map((item) => {
          const isCompleted = item.status === 'COMPLETED';
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-2.5 transition-all hover:border-slate-300"
            >
              {/* Header: ID, Original Token & Status Badge */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-gov-900 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                    {item.id}
                  </span>
                  {item.originalQueuePosition && (
                    <span className="text-[11px] font-semibold text-slate-500">
                      Orig #{item.originalQueuePosition}
                    </span>
                  )}
                </div>

                <span
                  className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                  )}
                  <span>{isCompleted ? t('statusCompleted') : t('statusRejected')}</span>
                </span>
              </div>

              {/* Applicant Name & Mobile */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 leading-snug font-devanagari">
                    {item.applicantName}
                  </h4>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{item.location}</span>
                  </div>
                </div>

                <a
                  href={`tel:${item.mobileNumber}`}
                  className="text-xs font-semibold text-gov-700 bg-blue-50 px-2 py-1 rounded-lg flex items-center gap-1 whitespace-nowrap"
                >
                  <Phone className="w-3 h-3" />
                  <span>{item.mobileNumber}</span>
                </a>
              </div>

              {/* Reason */}
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                <span className="font-semibold text-slate-500">{t('reasonPurpose')}: </span>
                <span className="font-medium text-slate-800">{item.reason}</span>
              </div>

              {/* Rejection reason or admin remarks */}
              {item.rejectionReason && (
                <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200/60 text-xs text-rose-800">
                  <span className="font-bold flex items-center gap-1 mb-0.5">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {t('rejectionReason')}:
                  </span>
                  <p className="leading-relaxed">{item.rejectionReason}</p>
                </div>
              )}

              {item.adminRemarks && (
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 text-xs text-emerald-800">
                  <span className="font-bold block mb-0.5">प्रशासकीय शेरा (Remarks):</span>
                  <p className="leading-relaxed">{item.adminRemarks}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="pt-1.5 flex flex-wrap items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 gap-1">
                <div className="flex items-center gap-1">
                  <span>नोंदणी:</span>
                  <span className="font-medium text-slate-600">
                    {formatDateTime(item.submittedAt, language)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span>{isCompleted ? 'पूर्ण:' : 'नाकारले:'}</span>
                  <span className="font-medium text-slate-600">
                    {formatDateTime(item.completedAt || item.rejectedAt, language)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. TABLET & DESKTOP DATA TABLE (Visible on md and above) */}
      <div className="hidden md:block bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">ID & Token</th>
                <th className="py-3.5 px-4">{t('applicantName')}</th>
                <th className="py-3.5 px-4">{t('reasonPurpose')}</th>
                <th className="py-3.5 px-4">{t('sourceLocation')}</th>
                <th className="py-3.5 px-4">{t('finalStatus')}</th>
                <th className="py-3.5 px-4">Submitted At</th>
                <th className="py-3.5 px-4">Resolved At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {records.map((item) => {
                const isCompleted = item.status === 'COMPLETED';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* ID & Original Queue */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-gov-900">{item.id}</div>
                      {item.originalQueuePosition && (
                        <div className="text-[11px] text-slate-400">Orig #{item.originalQueuePosition}</div>
                      )}
                    </td>

                    {/* Applicant & Mobile */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 font-devanagari">{item.applicantName}</div>
                      <a
                        href={`tel:${item.mobileNumber}`}
                        className="text-xs text-gov-700 hover:underline flex items-center gap-1 mt-0.5"
                      >
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{item.mobileNumber}</span>
                      </a>
                    </td>

                    {/* Reason & Remarks */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-medium text-slate-800 line-clamp-2">{item.reason}</div>
                      {item.rejectionReason && (
                        <div className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 flex-shrink-0" />
                          <span className="line-clamp-1">{item.rejectionReason}</span>
                        </div>
                      )}
                      {item.adminRemarks && (
                        <div className="text-[11px] text-emerald-700 mt-1 line-clamp-1">
                          शेरा: {item.adminRemarks}
                        </div>
                      )}
                    </td>

                    {/* Location */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span>{item.location}</span>
                      </div>
                    </td>

                    {/* Final Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        )}
                        <span>{isCompleted ? t('statusCompleted') : t('statusRejected')}</span>
                      </span>
                    </td>

                    {/* Timestamps */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                      {formatDateTime(item.submittedAt, language)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                      {formatDateTime(item.completedAt || item.rejectedAt, language)}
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
