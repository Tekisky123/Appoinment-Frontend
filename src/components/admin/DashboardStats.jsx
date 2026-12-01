import React from 'react';
import { Users, Clock, CheckCircle2, XCircle, ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { formatTime12h, getAppointmentDisplayTime } from '../../utils/timeUtils';

const DashboardStatsInner = () => {
  const { activeQueue = [], history = [], dashboardStats, slotDuration = 20, extendAppointmentTime } = useQueue();
  const { t } = useLanguage();

  const safeQueue = Array.isArray(activeQueue) ? activeQueue.filter(Boolean) : [];
  const safeHistory = Array.isArray(history) ? history.filter(Boolean) : [];

  const completedCount = dashboardStats?.completed ?? safeHistory.filter((item) => item.status === 'COMPLETED').length;
  const rejectedCount = dashboardStats?.rejected ?? safeHistory.filter((item) => item.status === 'REJECTED').length;
  const totalToday = dashboardStats?.todayTotal || (safeQueue.length + completedCount + rejectedCount);
  const activeCount = dashboardStats?.activeQueue ?? safeQueue.length;

  const currentServing = safeQueue.length > 0 ? safeQueue[0] : null;
  const nextUp = safeQueue.length > 1 ? safeQueue[1] : null;

  const formatSlotTime = (item) => {
    if (!item) return '';
    if (item.appointmentTime) return item.appointmentTime;
    if (item.bookingTime) return item.bookingTime;
    const raw = item.estimatedTimeFormatted || item.timeSlot || item.estimatedStartTime || '';
    if (typeof raw !== 'string' || !raw.trim()) {
      return item.submittedAt || item.createdAt ? formatTime12h(item.submittedAt || item.createdAt) : '';
    }

    try {
      const parts = raw.split(/[–-]/);
      return parts && parts[0] ? parts[0].trim() : raw.trim();
    } catch {
      return '';
    }
  };

  const formatCurrentServingSlot = (item) => {
    if (!item) return '02:00 PM – 02:20 PM';
    return getAppointmentDisplayTime(item, slotDuration, true);
  };

  const nextUpTime = formatSlotTime(nextUp);

  return (
    <div className="space-y-4">
      {/* 4 Key Metric Cards (2x2 on mobile, 1x4 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Active Queue */}
        <div className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 border-t-2 border-t-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide truncate">
              {t('activeQueueCount')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">
              {activeCount}
            </h4>
            <span className="text-[11px] text-emerald-800 font-semibold mt-0.5 block">
              Live In Waiting
            </span>
          </div>
          <div className="p-2.5 rounded bg-slate-100 border border-slate-200 text-slate-800 flex-shrink-0">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        {/* Today's Total */}
        <div className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 border-t-2 border-t-amber-600 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide truncate">
              {t('todaysTotal')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">
              {totalToday}
            </h4>
            <span className="text-[11px] text-slate-600 font-medium mt-0.5 block">
              Tokens Issued Today
            </span>
          </div>
          <div className="p-2.5 rounded bg-slate-100 border border-slate-200 text-slate-800 flex-shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 border-t-2 border-t-emerald-700 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide truncate">
              {t('completedCount')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-bold text-emerald-800 mt-1 tabular-nums">
              {completedCount}
            </h4>
            <span className="text-[11px] text-emerald-800 font-medium mt-0.5 block">
              Grievances Resolved
            </span>
          </div>
          <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        {/* Rejected */}
        <div className="bg-white p-3.5 sm:p-4 rounded-md border border-slate-300 border-t-2 border-t-red-700 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide truncate">
              {t('rejectedCount')}
            </p>
            <h4 className="text-2xl sm:text-3xl font-bold text-red-800 mt-1 tabular-nums">
              {rejectedCount}
            </h4>
            <span className="text-[11px] text-red-800 font-medium mt-0.5 block">
              Non-jurisdiction
            </span>
          </div>
          <div className="p-2.5 rounded bg-red-50 border border-red-200 text-red-800 flex-shrink-0">
            <XCircle className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Currently In Office / Serving Spotlight (High-Contrast Official Card) */}
      <div className="bg-white rounded-md border border-slate-300 overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-3 border-b-2 border-amber-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300">
              {t('currentlyServing')} (Token #1)
            </span>
          </div>
          <Link
            to="/admin/appointments"
            className="text-xs font-bold text-white hover:text-amber-300 flex items-center gap-1 transition-colors self-start sm:self-auto underline underline-offset-2"
          >
            <span>Manage Live Queue</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {currentServing ? (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block bg-amber-100 text-amber-950 border border-amber-400 text-xs font-bold px-2.5 py-0.5 rounded font-mono">
                  {currentServing.id || currentServing.appointmentId || 'ZP-TOKEN'}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight font-devanagari">
                  {currentServing.applicantName || 'नागरिक'}
                </h3>
                {(currentServing.schoolName || currentServing.designation) && (
                  <p className="text-xs sm:text-sm text-slate-700 font-medium font-devanagari">
                    {currentServing.schoolName}
                    {currentServing.schoolName && currentServing.designation ? ' | ' : ''}
                    {currentServing.designation}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-700 flex-shrink-0" aria-hidden="true" />
                  <span>{currentServing.location || currentServing.sourceLocation || 'Nanded'}</span>
                </p>
              </div>

              <div className="bg-slate-50 p-3 rounded border border-slate-300 text-left md:text-right min-w-[210px]">
                <div className="flex items-center justify-between md:justify-end gap-2 mb-1">
                  <span className="text-[11px] uppercase font-bold text-slate-700">
                    Allocated Time Slot
                  </span>
                  {extendAppointmentTime && currentServing && (
                    <button
                      type="button"
                      onClick={() => extendAppointmentTime(currentServing.id || currentServing.appointmentId, 5)}
                      className="text-xs font-bold text-slate-900 bg-white hover:bg-slate-200 border border-slate-400 px-2 py-0.5 rounded cursor-pointer transition-colors"
                      title="वेळ +५ मिनिटे वाढवा (Increase time by 5 min)"
                    >
                      +5 Min
                    </button>
                  )}
                </div>
                <span className="text-sm sm:text-base font-bold text-emerald-900 tabular-nums">
                  {formatCurrentServingSlot(currentServing)}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded border border-slate-200 text-xs sm:text-sm text-slate-900">
              <span className="font-bold text-slate-800">भेटीचा उद्देश / तक्रार: </span>
              <span className="font-medium">{currentServing.reason || 'प्रशासकीय भेट'}</span>
              {(currentServing.details || currentServing.issueDetails) && (
                <p className="mt-1 text-slate-700 text-xs sm:text-sm leading-relaxed">
                  "{currentServing.details || currentServing.issueDetails}"
                </p>
              )}
            </div>

            {nextUp && (
              <div className="text-xs sm:text-sm text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-slate-200 gap-1">
                <span className="font-semibold text-slate-700">{t('nextInQueue')}:</span>
                <span className="text-slate-900 font-bold">
                  Token #{nextUp.queuePosition || nextUp.currentQueuePosition || 2} — {nextUp.applicantName || 'नागरिक'}
                  {nextUpTime ? ` (${nextUpTime})` : ''}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 px-4 text-center text-slate-700 text-sm">
            <p>{t('noActiveAppointments')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const DashboardStats = (props) => (
  <ErrorBoundary>
    <DashboardStatsInner {...props} />
  </ErrorBoundary>
);
