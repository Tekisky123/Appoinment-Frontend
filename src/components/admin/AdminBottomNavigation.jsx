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
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-slate-300 pb-safe"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center relative py-1.5 text-xs transition-colors border-t-2 ${
                  isActive
                    ? 'text-slate-900 font-bold border-slate-900 bg-slate-100'
                    : 'text-slate-700 font-medium border-transparent hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative mb-0.5">
                    <Icon
                      className={`w-5 h-5 ${isActive ? 'text-slate-900 stroke-[2.2]' : 'stroke-[1.8]'}`}
                      aria-hidden="true"
                    />
                    {item.badge !== null && (
                      <span className="absolute -top-1.5 -right-2.5 bg-amber-600 text-white text-[10px] font-bold px-1.5 rounded min-w-[18px] text-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-[78px]">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
