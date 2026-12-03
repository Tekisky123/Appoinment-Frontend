import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Phone, Users } from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { DashboardStats } from '../../components/admin/DashboardStats';
import { Pagination } from '../../components/common/Pagination';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { getReasonLabel } from '../../data/nandedOptions';
import { formatDateTime } from '../../utils/timeUtils';

const DASHBOARD_QUEUE_PAGE_SIZE = 5;

export const Dashboard = () => {
  const { activeQueue, slotDuration, loadDashboardOverview } = useQueue();
  const { t, language } = useLanguage();
  const [queuePage, setQueuePage] = useState(1);

  React.useEffect(() => {
    if (loadDashboardOverview) {
      loadDashboardOverview();
    }
  }, [loadDashboardOverview]);

  const totalQueuePages = Math.max(1, Math.ceil(activeQueue.length / DASHBOARD_QUEUE_PAGE_SIZE));
  const safeQueuePage = Math.min(queuePage, totalQueuePages);
  const paginatedQueue = activeQueue.slice(
    (safeQueuePage - 1) * DASHBOARD_QUEUE_PAGE_SIZE,
    safeQueuePage * DASHBOARD_QUEUE_PAGE_SIZE
  );

  return (
    <div className="space-y-5">
      {/* Office Availability Control */}
      <section className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov">
        <OfficeStatusToggle />
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <DashboardStats />
        </div>

        {/* Active Queue — Full Details with Pagination */}
        <div className="lg:col-span-5">
          <section className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                    {t('activeQueueCount')}
                  </h3>
                  <span
                    dir="ltr"
                    className="bg-gov-900 text-white text-[11px] font-semibold font-mono px-2 py-0.5 rounded-md tabular-nums"
                  >
                    {activeQueue.length}
                  </span>
                </div>
                <Link
                  to="/admin/appointments"
                  className="text-xs font-semibold text-gov-700 hover:text-gov-900 flex-shrink-0"
                >
                  {t('viewFullQueue')}
                </Link>
              </div>

              <div className="divide-y divide-slate-100 mt-1">
                {paginatedQueue.length > 0 ? (
                  paginatedQueue.map((item) => {
                    const pos = item.queuePosition || item.currentQueuePosition || '-';
                    const isFirst = Number(pos) === 1;
                    const idStr = item.id || item.appointmentId;
                    const detailsText = item.details || item.issueDetails;

                    return (
                      <div key={idStr} className="py-3.5 space-y-2">
                        {/* Top row: Token # + ID + Walk-in + Wait */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              dir="ltr"
                              className={`text-xs font-bold font-mono px-2 py-0.5 rounded tabular-nums ${
                                isFirst
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : 'bg-gov-900 text-white'
                              }`}
                            >
                              #{pos}
                            </span>
                            <span
                              dir="ltr"
                              className="text-xs font-mono font-semibold text-slate-600 truncate"
                            >
                              {idStr}
                            </span>
                            {item.isWalkIn && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                {t('walkInBtn')}
                              </span>
                            )}
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded tabular-nums flex-shrink-0 ${
                              isFirst
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>
                              {isFirst
                                ? t('inSessionLabel')
                                : `${Math.max(1, (Number(pos) - 1) * slotDuration)} ${t('minutes')}`}
                            </span>
                          </span>
                        </div>

                        {/* Applicant Name + Phone */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {item.applicantName}
                          </p>
                          <a
                            href={`tel:${item.mobileNumber}`}
                            dir="ltr"
                            className="inline-flex items-center gap-1 text-xs font-mono text-gov-700 hover:underline bg-slate-50 px-2 py-0.5 rounded border border-slate-200"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{item.mobileNumber}</span>
                          </a>
                        </div>

                        {/* Location & Submitted Time */}
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 min-w-0">
                            <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{item.location}</span>
                          </span>
                          <span dir="ltr" className="text-[11px] text-slate-400 tabular-nums">
                            {formatDateTime(item.submittedAt, language)}
                          </span>
                        </div>

                        {/* Subject + Issue Details */}
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                          <p className="font-semibold text-slate-800">
                            {getReasonLabel(item.reason, language)}
                          </p>
                          {detailsText && (
                            <p className="text-slate-600 leading-relaxed">{detailsText}</p>
                          )}
                          {Array.isArray(item.internalRemarks) && item.internalRemarks.length > 0 && (
                            <div className="pt-1 mt-1 border-t border-slate-200/70 text-[11px] text-amber-900">
                              <span className="font-semibold">{t('internalRemarksTitle')}: </span>
                              <span>{item.internalRemarks.map((r) => r.text).join(' • ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-10 text-center text-xs text-slate-400 space-y-2">
                    <Users className="w-7 h-7 mx-auto text-slate-300" />
                    <p>{t('noActiveAppointments')}</p>
                  </div>
                )}
              </div>
            </div>

            <Pagination
              currentPage={safeQueuePage}
              totalItems={activeQueue.length}
              pageSize={DASHBOARD_QUEUE_PAGE_SIZE}
              onPageChange={setQueuePage}
              className="mt-2"
            />
          </section>
        </div>
      </div>
    </div>
  );
};
