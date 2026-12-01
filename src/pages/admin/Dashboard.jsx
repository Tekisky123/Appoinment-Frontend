import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Users, ArrowUpRight, CheckCircle2, XCircle, CalendarClock } from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { DashboardStats } from '../../components/admin/DashboardStats';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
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
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Office Status Control */}
      <section className="bg-white p-3.5 sm:p-5 rounded-md border border-slate-300">
        <OfficeStatusToggle />
      </section>

      {/* 2. Responsive Grid for Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Left Column (Stats & Serving Spotlight) */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-5">
          <DashboardStats />
        </div>

        {/* Right Column (Quick Actions & Recent Activity) */}
        <div className="lg:col-span-4 space-y-4 sm:space-y-5">
          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <Link
              to={`/appointment/${officeCode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 hover:border-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded bg-amber-50 border border-amber-300 text-amber-800 flex-shrink-0">
                  <QrCode className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-bold text-slate-900 block truncate">
                    {t('quickQrAccess')}
                  </span>
                  <span className="text-xs text-slate-600 block">
                    {isOnline ? 'Online (Active Form)' : 'Offline (Unavailable)'}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-700 flex-shrink-0" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/appointments"
              className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 hover:border-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded bg-slate-100 border border-slate-300 text-slate-900 flex-shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-bold text-slate-900 block truncate">
                    {t('navQueue')}
                  </span>
                  <span className="text-xs text-slate-600 block">
                    Manage Real-time Queue
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-700 flex-shrink-0" aria-hidden="true" />
            </Link>
          </div>

          {/* Recent Activity Log */}
          <section className="bg-white p-4 rounded-md border border-slate-300">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
                {t('recentActivity')}
              </h3>
              <Link
                to="/admin/history"
                className="text-xs font-bold text-slate-900 hover:underline transition-colors"
              >
                {t('filterAll')} →
              </Link>
            </div>

            <div className="divide-y divide-slate-200 mt-1 max-h-[380px] overflow-y-auto no-scrollbar">
              {recentLogs.length > 0 ? (
                recentLogs.map((item) => {
                  const isCompleted = item.status === 'COMPLETED';
                  const isRescheduled = item.status === 'RESCHEDULED';

                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-2 rounded border flex-shrink-0 ${
                            isCompleted
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : isRescheduled
                                ? 'bg-amber-50 border-amber-300 text-amber-800'
                                : 'bg-red-50 border-red-200 text-red-800'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          ) : isRescheduled ? (
                            <CalendarClock className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate font-devanagari">
                            {item.applicantName}
                          </p>
                          <p className="text-xs text-slate-600 truncate">
                            {item.reason}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded border inline-block ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                              : isRescheduled
                                ? 'bg-amber-50 text-amber-900 border-amber-300'
                                : 'bg-red-50 text-red-900 border-red-200'
                          }`}
                        >
                          {isCompleted
                            ? t('statusCompleted')
                            : isRescheduled
                              ? 'Rescheduled'
                              : t('statusRejected')}
                        </span>
                        <span className="text-[11px] text-slate-600 block mt-0.5 tabular-nums">
                          {formatTime12h(item.completedAt || item.rescheduledAt || item.rejectedAt, language)}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-6 text-center text-xs sm:text-sm text-slate-600">
                  No recent activity recorded yet today.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
