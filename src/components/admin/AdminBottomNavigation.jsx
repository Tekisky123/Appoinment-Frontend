import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, History, Settings } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminBottomNavigation = () => {
  const { activeQueue } = useQueue();
  const { t } = useLanguage();

  const navItems = [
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
    // Hidden on tablets and desktops (>= md breakpoint) where desktop top header nav is used
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      <div className="max-w-md mx-auto grid grid-cols-4 h-14">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center relative py-1 text-[11px] font-semibold transition-colors duration-200 active:scale-95 ${
                  isActive
                    ? 'text-gov-900 font-bold'
                    : 'text-slate-500 hover:text-slate-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative mb-0.5">
                    <Icon
                      className={`w-5 h-5 transition-transform ${
                        isActive ? 'scale-110 text-gov-900 stroke-[2.5]' : 'stroke-[1.8]'
                      }`}
                    />
                    {item.badge !== null && (
                      <span className="absolute -top-1 -right-2 bg-gov-900 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-4 text-center ring-2 ring-white animate-pulse">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-[70px]">{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-1 w-8 h-1 bg-gov-900 rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
