import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  History,
  Settings,
  ExternalLink,
  Power,
  ShieldCheck
} from 'lucide-react';
import { authService } from '../api';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminBottomNavigation } from '../components/admin/AdminBottomNavigation';
import { NetworkBanner } from '../components/common/NetworkBanner';
import { ToastNotification } from '../components/common/ToastNotification';
import { ZpLogo } from '../components/common/ZpLogo';

export const AdminLayout = () => {
  const { adminUser, adminToken, activeQueue, officeCode, logout } = useQueue();
  const { t, isRtl } = useLanguage();
  const [verifiedToken, setVerifiedToken] = useState('');

  useEffect(() => {
    let active = true;
    if (!adminToken) return undefined;

    authService
      .getCurrentUser()
      .then((res) => {
        if (!active) return;
        if (res && res.success && res.user) {
          setVerifiedToken(adminToken);
        } else {
          logout();
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      });

    return () => {
      active = false;
    };
  }, [adminToken, logout]);

  if (!adminUser || !adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  if (verifiedToken !== adminToken) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-8 h-8 border-2 border-gov-800 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600">{t('checkingSession')}</p>
      </div>
    );
  }

  const navLinks = [
    { to: '/admin/dashboard', label: t('navDashboard'), icon: LayoutDashboard, badge: null },
    {
      to: '/admin/appointments',
      label: t('navQueue'),
      icon: Users,
      badge: activeQueue.length > 0 ? activeQueue.length : null
    },
    { to: '/admin/history', label: t('navHistory'), icon: History, badge: null },
    { to: '/admin/settings', label: t('navSettings'), icon: Settings, badge: null }
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 flex antialiased overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 bg-white border-e border-slate-200 z-30">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200 bg-gov-900 text-white">
          <ZpLogo size={34} className="rounded-full bg-white/10 p-0.5 flex-shrink-0" />
          <div className="min-w-0 leading-tight">
            <span className="text-xs font-bold text-white font-devanagari block truncate">
              {t('govTitle')}
            </span>
            <span className="text-[11px] text-amber-300 font-medium block truncate">
              {t('ceoOffice')}
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gov-50 text-gov-900 font-semibold border border-gov-200/80'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span className="bg-gov-900 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-200">
            <a
              href={`/appointment/${officeCode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <span>{t('quickQrAccess')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </nav>

        {/* Officer Footer */}
        <div className="p-3 border-t border-slate-200 space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-lg bg-gov-50 border border-gov-200 text-gov-800 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {adminUser.name || 'CEO Office'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {adminUser.role || 'Administrator'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <Power className="w-3.5 h-3.5" />
            <span>{t('logoutBtn')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 lg:ps-64">
        <NetworkBanner />
        <AdminHeader />
        <ToastNotification />

        <main className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-6 pb-24 lg:pb-8">
          <Outlet />
        </main>

        <AdminBottomNavigation />
      </div>
    </div>
  );
};
