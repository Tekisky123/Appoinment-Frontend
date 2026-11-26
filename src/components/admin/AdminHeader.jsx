import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Power, LayoutDashboard, Users, History, Settings, ShieldCheck, User } from 'lucide-react';
import { ZpLogo } from '../common/ZpLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminHeader = () => {
  const { isOnline, adminUser, logout, activeQueue } = useQueue();
  const { t } = useLanguage();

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
    <header className="sticky top-0 z-40 bg-gov-900 text-white shadow-md border-b border-gov-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[3.75rem] sm:min-h-[4rem] py-1.5 sm:py-2 gap-2 sm:gap-4">
          {/* Left: Emblem, Title & Live Status */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <NavLink to="/admin/dashboard" className="flex items-center gap-2 sm:gap-2.5 group">
              <ZpLogo
                size={40}
                className="ring-2 ring-amber-400/40 rounded-full flex-shrink-0 transition-transform group-hover:scale-105"
              />
              <div className="flex flex-col justify-center leading-tight">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm lg:text-base font-black tracking-wide text-white font-devanagari whitespace-nowrap">
                    जिल्हा परिषद नांदेड
                  </span>
                  {/* Status Indicator Pill */}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap flex-shrink-0 ${
                      isOnline
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                      }`}
                    />
                    <span>
                      {isOnline ? 'सुरू' : 'बंद'}
                    </span>
                  </span>
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-amber-300 whitespace-nowrap">
                  {t('ceoOffice')}
                </p>
              </div>
            </NavLink>
          </div>

          {/* Center (Desktop / Tablet Nav Links) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 flex-shrink-0">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-all duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-white/15 text-white shadow-inner font-bold border border-white/20'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                  {item.badge !== null && (
                    <span className="bg-amber-400 text-gov-950 text-[10px] font-black px-1.5 py-0.2 rounded-full min-w-4 text-center">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Language, Notifications & User Info */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <LanguageSwitcher className="flex-shrink-0" />

            {/* Notification Bell */}
            <button
              type="button"
              aria-label="Notifications"
              className="p-1.5 sm:p-2 rounded-xl bg-gov-800/80 hover:bg-gov-700 text-slate-200 hover:text-white transition-colors relative flex-shrink-0"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full ring-2 ring-gov-900" />
            </button>

            {/* Desktop User Chip (Hidden on medium/compact screens to avoid crowding) */}
            <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-gov-800 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs ring-1 ring-amber-400/30">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left leading-none">
                <span className="text-xs font-bold text-white block">CEO Office</span>
                <span className="text-[10px] text-slate-400">Super Admin</span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              type="button"
              title="Logout"
              aria-label="Logout"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/80 border border-rose-800/50 text-rose-200 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold flex-shrink-0 whitespace-nowrap active:scale-95"
            >
              <Power className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline">{t('logoutBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
