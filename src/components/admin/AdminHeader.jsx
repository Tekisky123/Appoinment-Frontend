import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Power, LayoutDashboard, Users, History, Settings, ShieldCheck } from 'lucide-react';
import { ZpLogo } from '../common/ZpLogo';
import { GovTricolorStrip } from '../common/GovHeader';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { NotificationPanel } from './NotificationPanel';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminHeader = () => {
  const { isOnline, logout, activeQueue, unreadNotificationsCount } = useQueue();
  const { t } = useLanguage();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const navLinks = [
    {
      to: '/admin/dashboard',
      label: t('navDashboard'),
      icon: LayoutDashboard,
      badge: null,
    },
    {
      to: '/admin/appointments',
      label: t('navQueue'),
      icon: Users,
      badge: activeQueue.length > 0 ? activeQueue.length : null,
    },
    {
      to: '/admin/history',
      label: t('navHistory'),
      icon: History,
      badge: null,
    },
    {
      to: '/admin/settings',
      label: t('navSettings'),
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b-2 border-amber-600">
      <GovTricolorStrip />
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between min-h-[3.75rem] py-1.5 gap-2 sm:gap-4">
          {/* Left: Official Emblem, Title & Status */}
          <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
            <NavLink to="/admin/dashboard" className="flex items-center gap-2 min-w-0">
              <ZpLogo size={38} className="rounded-full border border-amber-500/60 flex-shrink-0" />
              <div className="flex flex-col justify-center leading-tight min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm lg:text-base font-bold text-white font-devanagari whitespace-nowrap">
                    जिल्हा परिषद नांदेड
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap flex-shrink-0 border ${
                      isOnline
                        ? 'bg-emerald-900 text-emerald-200 border-emerald-600'
                        : 'bg-red-900 text-red-200 border-red-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOnline ? 'bg-emerald-400' : 'bg-red-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{isOnline ? 'सुरू' : 'बंद'}</span>
                  </span>
                </div>
                <p className="text-[11px] font-medium text-amber-300 whitespace-nowrap truncate">
                  {t('ceoOffice')}
                </p>
              </div>
            </NavLink>
          </div>

          {/* Center (Desktop / Tablet Nav Links) */}
          <nav className="hidden md:flex items-center gap-1 flex-shrink-0" aria-label="Main administration navigation">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-white text-slate-900 font-bold'
                        : 'text-slate-200 hover:text-white hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge !== null && (
                    <span className="bg-amber-600 text-white text-[11px] font-bold px-1.5 py-0.2 rounded min-w-[20px] text-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Language, Notifications, User & Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <LanguageSwitcher dark className="flex-shrink-0" />

            {/* Notification Bell with Dropdown */}
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsNotificationsOpen((prev) => !prev)}
                aria-label="Notifications"
                aria-expanded={isNotificationsOpen}
                className="min-w-[40px] min-h-[40px] p-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 transition-colors relative flex items-center justify-center cursor-pointer"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-600 text-white font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded flex items-center justify-center border border-slate-900 tabular-nums">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>

              <NotificationPanel
                isOpen={isNotificationsOpen}
                onClose={() => setIsNotificationsOpen(false)}
              />
            </div>

            {/* Desktop User Info */}
            <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-700 flex-shrink-0">
              <div className="w-8 h-8 rounded bg-slate-800 border border-slate-600 text-amber-300 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-left leading-tight">
                <span className="text-xs font-bold text-white block">CEO Office</span>
                <span className="text-[11px] text-slate-300">Super Admin</span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              type="button"
              title="Logout"
              aria-label="Logout"
              className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded bg-red-800 hover:bg-red-700 border border-red-600 text-white transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold flex-shrink-0 whitespace-nowrap cursor-pointer"
            >
              <Power className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t('logoutBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
