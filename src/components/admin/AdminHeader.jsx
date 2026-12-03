import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogOut, RefreshCw } from 'lucide-react';
import { NationalEmblem } from '../common/ZpLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatTime12h } from '../../utils/timeUtils';

export const AdminHeader = () => {
  const { isOnline, logout, refreshAdminData, lastSyncedAt } = useQueue();
  const { t, language } = useLanguage();
  const location = useLocation();

  const [isRefreshing, setIsRefreshing] = useState(false);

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

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all duration-200">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Mobile National Emblem + Zilla Parishad Title or Desktop Page Title */}
        <div className="flex items-center gap-2 min-w-0">
          <NavLink to="/admin/dashboard" className="flex lg:hidden items-center gap-2 min-w-0">
            <NationalEmblem height={30} variant="light" />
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
