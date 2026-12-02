import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages (eagerly loaded for instant QR scan response)
import { AppointmentForm } from '../pages/public/AppointmentForm';
import { Unavailable } from '../pages/public/Unavailable';
import { Success } from '../pages/public/Success';

// Admin Pages (lazy-loaded to keep public bundle minimal and fast)
const AdminLayout = lazy(() =>
  import('../layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const Login = lazy(() => import('../pages/admin/Login').then((m) => ({ default: m.Login })));
const Dashboard = lazy(() =>
  import('../pages/admin/Dashboard').then((m) => ({ default: m.Dashboard }))
);
const Appointments = lazy(() =>
  import('../pages/admin/Appointments').then((m) => ({ default: m.Appointments }))
);
const History = lazy(() =>
  import('../pages/admin/History').then((m) => ({ default: m.History }))
);
const Settings = lazy(() =>
  import('../pages/admin/Settings').then((m) => ({ default: m.Settings }))
);

const RouteFallback = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center">
    <div className="w-7 h-7 border-2 border-gov-900 border-t-transparent rounded-full animate-spin" />
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/appointment/zp-ceo-nanded" replace />} />

        {/* Public Citizen Routes */}
        <Route path="/appointment/:officeCode" element={<AppointmentForm />} />
        <Route path="/appointment/:officeCode/unavailable" element={<Unavailable />} />
        <Route path="/appointment/:officeCode/success" element={<Success />} />

        {/* Admin Console Routes */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/appointment/zp-ceo-nanded" replace />} />
      </Routes>
    </Suspense>
  );
};
