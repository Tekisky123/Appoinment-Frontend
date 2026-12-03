import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, History, Settings } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminBottomNavigation = () => {
  const { activeQueue } = useQueue();
  const { t } = useLanguage();

  const navItems = [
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
    <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-6px_20px_-6px_rgba(15,23,42,0.1)] pb-safe transition-all duration-200">
      <div className="max-w-lg mx-auto grid grid-cols-4 h-16 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center relative py-1.5 text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                  isActive ? 'text-gov-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`relative px-3.5 py-1 rounded-full transition-all duration-200 ease-out mb-0.5 ${
                      isActive ? 'bg-gov-900/10 text-gov-900' : 'bg-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] transition-transform duration-200 ${
                        isActive ? 'text-gov-900 stroke-[2.25] scale-105' : 'stroke-[1.75]'
                      }`}
                    />
                    {item.badge !== null && (
                      <span
                        dir="ltr"
                        className="absolute -top-0.5 right-1 bg-gov-900 text-white text-[10px] font-semibold px-1.5 rounded-full min-w-[16px] text-center tabular-nums shadow-xs"
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-[76px] leading-none">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
