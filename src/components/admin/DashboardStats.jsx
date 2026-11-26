import React from 'react';
import { Users, Clock, CheckCircle2, XCircle, ArrowRight, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const DashboardStats = () => {
  const { activeQueue, history, dashboardStats } = useQueue();
  const { t } = useLanguage();

  const completedCount = dashboardStats?.completed ?? history.filter((item) => item.status === 'COMPLETED').length;
  const rejectedCount = dashboardStats?.rejected ?? history.filter((item) => item.status === 'REJECTED').length;
  const totalToday = dashboardStats?.todayTotal || (activeQueue.length + completedCount + rejectedCount);
  const activeCount = dashboardStats?.activeQueue ?? activeQueue.length;

  const currentServing = activeQueue.length > 0 ? activeQueue[0] : null;
  const nextUp = activeQueue.length > 1 ? activeQueue[1] : null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 4 Key Metric Cards (2x2 on mobile, 1x4 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Active Queue */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('activeQueueCount')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-black text-gov-900 mt-1">
              {activeCount}
            </h4>
            <span className="text-[10px] sm:text-xs text-emerald-600 font-semibold flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live In Waiting
            </span>
          </div>
          <div className="p-3 sm:p-3.5 rounded-2xl bg-blue-50 text-gov-700">
            <Users className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
        </div>

        {/* Today's Total */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('todaysTotal')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
              {totalToday}
            </h4>
            <span className="text-[10px] sm:text-xs text-slate-400 font-medium mt-1 block">
              Tokens Issued Today
            </span>
          </div>
          <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 text-slate-600">
            <Clock className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('completedCount')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
              {completedCount}
            </h4>
            <span className="text-[10px] sm:text-xs text-emerald-600 font-medium mt-1 block">
              Grievances Resolved
            </span>
          </div>
          <div className="p-3 sm:p-3.5 rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
        </div>

        {/* Rejected */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('rejectedCount')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-black text-rose-700 mt-1">
              {rejectedCount}
            </h4>
            <span className="text-[10px] sm:text-xs text-rose-500 font-medium mt-1 block">
              Non-jurisdiction
            </span>
          </div>
          <div className="p-3 sm:p-3.5 rounded-2xl bg-rose-50 text-rose-600">
            <XCircle className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
        </div>
      </div>

      {/* Currently In Office / Serving Spotlight */}
      <div className="bg-gradient-to-br from-gov-900 to-gov-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-gov-lg border border-gov-800 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 sm:pb-4 border-b border-gov-800/80 gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300">
              {t('currentlyServing')} (Token #1)
            </span>
          </div>
          <Link
            to="/admin/appointments"
            className="text-xs font-bold text-amber-300 hover:text-white flex items-center gap-1 transition-colors self-start sm:self-auto"
          >
            Manage Live Queue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {currentServing ? (
          <div className="pt-3 sm:pt-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="inline-block bg-amber-400 text-gov-950 text-xs font-extrabold px-2.5 py-0.5 rounded-full mb-1.5">
                  {currentServing.id}
                </div>
                <h3 className="text-lg sm:text-2xl font-bold text-white leading-tight font-devanagari">
                  {currentServing.applicantName}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>{currentServing.location}</span>
                </p>
              </div>

              <div className="bg-gov-800/70 p-3 sm:p-4 rounded-2xl border border-gov-700/80 text-left md:text-right min-w-[200px]">
                <span className="text-[10px] sm:text-xs uppercase font-bold text-slate-400 block">
                  Allocated Time Slot
                </span>
                <span className="text-sm sm:text-base font-extrabold text-emerald-300">
                  {currentServing.estimatedTimeFormatted || currentServing.timeSlot || '02:00 PM – 02:20 PM'}
                </span>
              </div>
            </div>

            <div className="mt-3 bg-gov-800/50 p-3 sm:p-4 rounded-xl border border-gov-700/50 text-xs sm:text-sm text-slate-200">
              <span className="font-semibold text-amber-300">भेटीचा उद्देश / तक्रार: </span>
              <span>{currentServing.reason}</span>
              {(currentServing.details || currentServing.issueDetails) && (
                <p className="mt-1 text-slate-300 text-xs leading-relaxed opacity-90">
                  "{currentServing.details || currentServing.issueDetails}"
                </p>
              )}
            </div>

            {nextUp && (
              <div className="mt-3 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-gov-800 gap-1">
                <span className="text-slate-400">{t('nextInQueue')}:</span>
                <span className="text-slate-100 font-semibold">
                  Token #{nextUp.queuePosition || nextUp.currentQueuePosition || 2} — {nextUp.applicantName}
                  {nextUp.estimatedTimeFormatted
                    ? ` (${(nextUp.estimatedTimeFormatted.split(/[–-]/)[0] || nextUp.estimatedTimeFormatted).trim()})`
                    : ''}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-slate-300 text-xs sm:text-sm">
            <p>{t('noActiveAppointments')}</p>
          </div>
        )}
      </div>
    </div>
  );
};
