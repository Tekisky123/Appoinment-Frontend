import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Users, ArrowUpRight, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { DashboardStats } from '../../components/admin/DashboardStats';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { getReasonLabel } from '../../data/nandedOptions';
import { formatTime12h } from '../../utils/timeUtils';

export const Dashboard = () => {
  const { history, officeCode, isOnline, loadDashboardOverview } = useQueue();
  const { t, language } = useLanguage();

  React.useEffect(() => {
    if (loadDashboardOverview) {
      loadDashboardOverview();
    }
  }, [loadDashboardOverview]);

  const recentLogs = history.slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Office Availability Control */}
      <section className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov">
        <OfficeStatusToggle />
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <DashboardStats />
        </div>

        {/* Right Rail */}
        <div className="lg:col-span-4 space-y-5">
          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <Link
              to={`/appointment/${officeCode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-gov hover:border-gov-400 transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex-shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-slate-900 block truncate">
                    {t('quickQrAccess')}
                  </span>
                  <span className="text-xs text-slate-500 block truncate">
                    {isOnline ? t('officeOnline') : t('officeOffline')}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-gov-900 flex-shrink-0" />
            </Link>

            <Link
              to="/admin/appointments"
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-gov hover:border-gov-400 transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-gov-50 border border-gov-200 text-gov-800 flex-shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-slate-900 block truncate">
                    {t('navQueue')}
                  </span>
                  <span className="text-xs text-slate-500 block truncate">
                    {t('manageQueueDesc')}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-gov-900 flex-shrink-0" />
            </Link>
          </div>

          {/* Recent Activity */}
          <section className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-semibold text-slate-600">
                {t('recentActivity')}
              </h3>
              <Link
                to="/admin/history"
                className="text-xs font-semibold text-gov-700 hover:text-gov-900"
              >
                {t('filterAll')}
              </Link>
            </div>

            <div className="divide-y divide-slate-100 mt-1 max-h-[360px] overflow-y-auto no-scrollbar">
              {recentLogs.length > 0 ? (
                recentLogs.map((item) => {
                  const isCompleted = item.status === 'COMPLETED';
                  const isRescheduled = item.status === 'RESCHEDULED';
                  const isExpired = item.status === 'EXPIRED';
                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-1.5 rounded-lg flex-shrink-0 ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700'
                              : isRescheduled
                              ? 'bg-amber-50 text-amber-700'
                              : isExpired
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : isRescheduled || isExpired ? (
                            <Clock className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                            {item.applicantName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {getReasonLabel(item.reason, language)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded inline-block ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700'
                              : isRescheduled
                              ? 'bg-amber-50 text-amber-800'
                              : isExpired
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isCompleted
                            ? t('statusCompleted')
                            : isRescheduled
                            ? t('statusRescheduled')
                            : isExpired
                            ? t('statusExpired')
                            : t('statusRejected')}
                        </span>
                        <span dir="ltr" className="text-[11px] text-slate-400 block mt-0.5 tabular-nums">
                          {formatTime12h(
                            item.completedAt || item.rejectedAt || item.rescheduledAt || item.expiredAt,
                            language
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-slate-400">
                  {t('noHistoryRecords')}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
