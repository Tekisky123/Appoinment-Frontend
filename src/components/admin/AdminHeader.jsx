import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bell, LogOut, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { NationalEmblem, ZpLogo } from '../common/ZpLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { getReasonLabel } from '../../data/nandedOptions';
import { formatTime12h } from '../../utils/timeUtils';

const getStatusLabelKey = (status) => {
  switch (status) {
    case 'COMPLETED':
      return 'statusCompleted';
    case 'REJECTED':
      return 'statusRejected';
    case 'RESCHEDULED':
      return 'statusRescheduled';
    case 'EXPIRED':
      return 'statusExpired';
    default:
      return 'statusActive';
  }
};

export const AdminHeader = () => {
  const { isOnline, logout, activeQueue, history, refreshAdminData, lastSyncedAt } = useQueue();
  const { t, language } = useLanguage();
  const location = useLocation();

  const [showNotifications, setShowNotifications] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    if (location.pathname.includes('/appointments')) return t('navQueue');
    if (location.pathname.includes('/history')) return t('navHistory');
    if (location.pathname.includes('/settings')) return t('navSettings');
    return t('navDashboard');
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAdminData({ silent: true });
    } finally {
      setIsRefreshing(false);
    }
  };

  const recentFeed = [
    ...activeQueue.slice(0, 3).map((item) => ({
      id: item.id,
      title: item.applicantName,
      subtitle: `#${item.queuePosition} • ${getReasonLabel(item.reason, language)}`,
      type: 'ACTIVE'
    })),
    ...history.slice(0, 3).map((item) => ({
      id: item.id,
      title: item.applicantName,
      subtitle: `${t(getStatusLabelKey(item.status))} • ${item.id}`,
      type: item.status
    }))
  ].slice(0, 5);

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all duration-200">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Mobile Dual Emblem + Zilla Parishad Brand or Desktop Title */}
        <div className="flex items-center gap-2 min-w-0">
          <NavLink to="/admin/dashboard" className="flex lg:hidden items-center gap-1.5 sm:gap-2 min-w-0">
            <NationalEmblem height={26} variant="light" />
            <ZpLogo size={32} className="ring-1 ring-slate-200 bg-white" />
            <div className="min-w-0 leading-tight">
              <span className="text-xs sm:text-sm font-bold text-gov-900 block truncate">
                {t('govTitle')}
              </span>
              <span className="text-[10px] text-slate-500 block truncate">{getPageTitle()}</span>
            </div>
          </NavLink>

          <div className="hidden lg:flex items-center gap-3">
            <h1 className="text-base font-bold text-slate-900">{getPageTitle()}</h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-600' : 'bg-rose-600'}`}
              />
              {isOnline ? t('officeOnline') : t('officeOffline')}
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {lastSyncedAt && (
            <span dir="ltr" className="hidden md:inline-block text-[11px] text-slate-400 tabular-nums mr-1">
              {formatTime12h(lastSyncedAt, language)}
            </span>
          )}

          <button
            type="button"
            onClick={handleManualRefresh}
            aria-label={t('permRecheckBtn')}
            className="min-h-[38px] min-w-[38px] p-2 rounded-lg border border-slate-200 hover:bg-slate-50 active:scale-95 text-slate-600 transition-all duration-150 cursor-pointer flex items-center justify-center"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-gov-700' : ''}`} />
          </button>

          {/* Activity Popover */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              aria-label={t('recentActivity')}
              className="min-h-[38px] min-w-[38px] p-2 rounded-lg border border-slate-200 hover:bg-slate-50 active:scale-95 text-slate-600 transition-all duration-150 relative cursor-pointer flex items-center justify-center"
            >
              <Bell className="w-4 h-4" />
              {activeQueue.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-xl border border-slate-200 shadow-lg z-40 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">{t('recentActivity')}</span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {activeQueue.length} {t('statusActive')}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {recentFeed.length > 0 ? (
                    recentFeed.map((item) => (
                      <div key={`${item.type}-${item.id}`} className="px-4 py-2.5 flex items-start gap-2.5">
                        <div className="mt-0.5 flex-shrink-0">
                          {item.type === 'COMPLETED' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : item.type === 'REJECTED' || item.type === 'EXPIRED' ? (
                            <XCircle className="w-4 h-4 text-rose-600" />
                          ) : (
                            <Clock className="w-4 h-4 text-gov-700" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-800 truncate">{item.title}</p>
                          <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="px-4 py-6 text-center text-xs text-slate-400">
                      {t('noActiveAppointments')}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <LanguageSwitcher />

          <button
            onClick={logout}
            type="button"
            title={t('logoutBtn')}
            aria-label={t('logoutBtn')}
            className="lg:hidden min-h-[38px] min-w-[38px] p-2 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-600 text-rose-700 hover:text-white active:scale-95 transition-all duration-150 cursor-pointer flex items-center justify-center"
          >
            <LogOut className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </header>
  );
};
