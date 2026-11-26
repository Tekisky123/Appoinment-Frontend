import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';

// Admin Pages
import { Login } from '../pages/admin/Login';
import { Dashboard } from '../pages/admin/Dashboard';
import { Appointments } from '../pages/admin/Appointments';
import { History } from '../pages/admin/History';
import { Settings } from '../pages/admin/Settings';

// Public Pages
import { AppointmentForm } from '../pages/public/AppointmentForm';
import { Unavailable } from '../pages/public/Unavailable';
import { Success } from '../pages/public/Success';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Root redirect to official CEO Office QR Appointment Portal */}
      <Route path="/" element={<Navigate to="/appointment/zp-ceo-nanded" replace />} />

      {/* Public Routes */}
      <Route path="/appointment/:officeCode" element={<AppointmentForm />} />
      <Route path="/appointment/:officeCode/unavailable" element={<Unavailable />} />
      <Route path="/appointment/:officeCode/success" element={<Success />} />

      {/* Admin Login */}
      <Route path="/admin/login" element={<Login />} />

      {/* Admin Protected Routes with AdminLayout */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/appointment/zp-ceo-nanded" replace />} />
    </Routes>
  );
};
