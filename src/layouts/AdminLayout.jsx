import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';
import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminBottomNavigation } from '../components/admin/AdminBottomNavigation';
import { NetworkBanner } from '../components/common/NetworkBanner';
import { ToastNotification } from '../components/common/ToastNotification';

export const AdminLayout = () => {
  const { adminUser, adminToken } = useQueue();

  // Protect admin routes with authentication check
  if (!adminUser || !adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased overflow-x-hidden">
      <NetworkBanner />
      <AdminHeader />
      <ToastNotification />

      {/* Responsive container: Mobile: full-width / Tablet & Desktop: max-w-7xl */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3.5 sm:p-6 lg:p-8 pb-24 md:pb-8">
        <Outlet />
      </main>

      <AdminBottomNavigation />
    </div>
  );
};
