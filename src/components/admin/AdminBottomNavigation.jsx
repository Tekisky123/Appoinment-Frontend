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
    <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-safe">
      <div className="max-w-lg mx-auto grid grid-cols-4 h-14">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center relative py-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-gov-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative mb-0.5">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-gov-900 stroke-[2.2]' : 'stroke-[1.75]'}`} />
                    {item.badge !== null && (
                      <span className="absolute -top-1 -right-2.5 bg-gov-900 text-white text-[10px] font-semibold px-1.5 rounded-full min-w-[16px] text-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-[74px]">{item.label}</span>
                  {isActive && <span className="absolute top-0 w-10 h-0.5 bg-gov-900 rounded-b" />}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
