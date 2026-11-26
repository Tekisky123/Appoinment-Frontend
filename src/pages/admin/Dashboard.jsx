import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Users, History, Settings, ArrowUpRight, CheckCircle2, XCircle, Clock } from 'lucide-react';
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
    <div className="space-y-4 sm:space-y-6">
      {/* 1. Office Status Control (Large prominent banner across full width) */}
      <section className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm">
        <OfficeStatusToggle />
      </section>

      {/* 2. Responsive Grid for Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column (Stats & Serving Spotlight: 8 cols on lg) */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-6">
          <DashboardStats />
        </div>

        {/* Right Column (Quick Actions & Recent Activity: 4 cols on lg) */}
        <div className="lg:col-span-4 space-y-4 sm:space-y-6">
          {/* Quick Action Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3">
            <Link
              to={`/appointment/${officeCode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-gov-700 hover:shadow-md transition-all active:scale-[0.98] flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 group-hover:scale-105 transition-transform">
                  <QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 block">
                    {t('quickQrAccess')}
                  </span>
                  <span className="text-[10px] sm:text-xs text-slate-400">
                    {isOnline ? 'Online (Active Form)' : 'Offline (Unavailable)'}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-gov-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              to="/admin/appointments"
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-gov-700 hover:shadow-md transition-all active:scale-[0.98] flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-gov-700 group-hover:scale-105 transition-transform">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 block">
                    {t('navQueue')}
                  </span>
                  <span className="text-[10px] sm:text-xs text-slate-400">
                    Manage Real-time Queue
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-gov-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>

          {/* Recent Activity Log */}
          <section className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                {t('recentActivity')}
              </h3>
              <Link
                to="/admin/history"
                className="text-xs font-bold text-gov-700 hover:text-gov-900 transition-colors"
              >
                {t('filterAll')} →
              </Link>
            </div>

            <div className="divide-y divide-slate-100 mt-1 max-h-[380px] overflow-y-auto no-scrollbar">
              {recentLogs.length > 0 ? (
                recentLogs.map((item) => {
                  const isCompleted = item.status === 'COMPLETED';
                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-1.5 sm:p-2 rounded-xl flex-shrink-0 ${
                            isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                            {item.applicantName}
                          </p>
                          <p className="text-[10px] sm:text-xs text-slate-400 truncate">
                            {item.reason}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isCompleted ? t('statusCompleted') : t('statusRejected')}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {formatTime12h(item.completedAt || item.rejectedAt, language)}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-6 text-center text-xs text-slate-400">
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
