import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';

export const ProtectedRoute = () => {
  const { adminUser, adminToken } = useQueue();

  // If user is not authenticated or token is missing, redirect to admin login
  if (!adminUser || !adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};
