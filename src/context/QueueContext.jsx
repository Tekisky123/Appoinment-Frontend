import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authService,
  dashboardService,
  appointmentService,
  historyService,
  officeService,
  settingsService,
  socket
} from '../api';
import { INITIAL_ACTIVE_APPOINTMENTS, INITIAL_HISTORY_APPOINTMENTS } from '../data/mockAppointments';
import { recalculateQueue } from '../utils/queueUtils';

const QueueContext = createContext();

const OFFICE_CODE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

export const QueueProvider = ({ children }) => {
  // Office Online / Offline Status
  const [isOnline, setIsOnline] = useState(true);

  // Slot duration in minutes
  const [slotDuration, setSlotDuration] = useState(20);

  // Active FIFO Queue
  const [activeQueue, setActiveQueue] = useState([]);

  // History (Completed & Rejected)
  const [history, setHistory] = useState([]);

  // Dashboard Summary Statistics from Backend
  const [dashboardStats, setDashboardStats] = useState({
    todayTotal: 0,
    activeQueue: 0,
    completed: 0,
    rejected: 0,
    nextPosition: 1
  });

  // Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Admin Authentication State
  const [adminUser, setAdminUser] = useState(() => authService.getStoredUser());
  const [adminToken, setAdminToken] = useState(() => authService.getToken());

  // Network Online/Offline Status
  const [isNetworkOnline, setIsNetworkOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Toast Notification state
  const [toast, setToast] = useState(null);

  // Toast helper
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4000);
  }, []);

  const closeToast = () => setToast(null);

  // Sync network status
  useEffect(() => {
    const handleOnline = () => {
      setIsNetworkOnline(true);
      showToast('Internet connection restored', 'success');
    };
    const handleOffline = () => {
      setIsNetworkOnline(false);
      showToast('You are currently offline. Check network connection.', 'error');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // Synchronize with Axios auth expiration
  useEffect(() => {
    const handleAuthExpired = () => {
      setAdminUser(null);
      setAdminToken('');
      showToast('Session expired. Please log in again.', 'warning');
    };

    window.addEventListener('zp:auth:expired', handleAuthExpired);
    return () => window.removeEventListener('zp:auth:expired', handleAuthExpired);
  }, [showToast]);

  // Fetch Dashboard Overview via Axios dashboardService
  const loadDashboardOverview = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await dashboardService.getDashboardOverview(OFFICE_CODE);
      if (res && res.success && res.stats) {
        setDashboardStats(res.stats);
      }
    } catch (err) {
      console.warn('[QueueContext] Dashboard overview notice:', err.message);
    }
  }, [adminToken]);

  // Load initial office status, active queue, and history from backend
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch public office status via Axios officeService
      const officeRes = await officeService.getPublicOfficeStatus(OFFICE_CODE);
      if (officeRes && officeRes.success) {
        setIsOnline(officeRes.isOnline);
        if (officeRes.appointmentDurationMinutes) {
          setSlotDuration(officeRes.appointmentDurationMinutes);
        }
      }

      // 2. If authenticated, fetch active queue, history & dashboard stats via Axios
      if (adminToken) {
        const [queueRes, historyRes, dashRes] = await Promise.allSettled([
          appointmentService.getActiveAppointments(OFFICE_CODE),
          historyService.getHistory({}, OFFICE_CODE),
          dashboardService.getDashboardOverview(OFFICE_CODE)
        ]);

        if (queueRes.status === 'fulfilled' && queueRes.value?.success) {
          setActiveQueue(queueRes.value.activeQueue || []);
          if (queueRes.value.stats) {
            setDashboardStats(queueRes.value.stats);
          }
        } else {
          setActiveQueue(recalculateQueue(INITIAL_ACTIVE_APPOINTMENTS, slotDuration));
        }

        if (historyRes.status === 'fulfilled' && historyRes.value?.success) {
          setHistory(historyRes.value.history || []);
        } else {
          setHistory(INITIAL_HISTORY_APPOINTMENTS);
        }

        if (dashRes.status === 'fulfilled' && dashRes.value?.success && dashRes.value?.stats) {
          setDashboardStats(dashRes.value.stats);
        }
      } else {
        // Not authenticated: provide safe local fallback
        setActiveQueue(recalculateQueue(INITIAL_ACTIVE_APPOINTMENTS, slotDuration));
        setHistory(INITIAL_HISTORY_APPOINTMENTS);
      }
    } catch (err) {
      console.warn('[QueueContext] Backend fetch notice:', err.message);
      const savedQueue = localStorage.getItem('zp_active_queue');
      setActiveQueue(savedQueue ? JSON.parse(savedQueue) : recalculateQueue(INITIAL_ACTIVE_APPOINTMENTS, slotDuration));
      const savedHistory = localStorage.getItem('zp_history');
      setHistory(savedHistory ? JSON.parse(savedHistory) : INITIAL_HISTORY_APPOINTMENTS);
    } finally {
      setIsLoading(false);
    }
  }, [adminToken, slotDuration]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Real-Time Socket.IO event listeners
  useEffect(() => {
    if (adminToken) {
      socket.emit('join:admin');
    }

    const handleStatusUpdated = (data) => {
      if (data && typeof data.isOnline === 'boolean') {
        setIsOnline(data.isOnline);
        showToast(
          data.isOnline
            ? 'Office is now ONLINE. Accepting appointments.'
            : 'Office is now OFFLINE. Submissions disabled.',
          data.isOnline ? 'success' : 'warning'
        );
      }
    };

    const handleQueueUpdated = (data) => {
      if (data && Array.isArray(data.activeQueue)) {
        setActiveQueue(data.activeQueue);
      }
      if (data && data.stats) {
        setDashboardStats(data.stats);
      }
    };

    const handleNewAppointment = (data) => {
      if (data && data.appointment) {
        if (Array.isArray(data.activeQueue)) {
          setActiveQueue(data.activeQueue);
        } else {
          setActiveQueue((prev) => [...prev, data.appointment]);
        }
        if (data.stats) {
          setDashboardStats(data.stats);
        }
        showToast(
          `New appointment: ${data.appointment.applicantName} (Token #${data.appointment.currentQueuePosition || data.appointment.queuePosition})`,
          'info'
        );
      }
    };

    const handleAppointmentCompleted = (data) => {
      if (data) {
        if (Array.isArray(data.activeQueue)) {
          setActiveQueue(data.activeQueue);
        }
        if (data.appointment) {
          setHistory((prev) => [
            data.appointment,
            ...prev.filter((h) => h.id !== data.appointment.id && h.id !== data.appointment.appointmentId)
          ]);
        }
        if (data.stats) {
          setDashboardStats(data.stats);
        }
      }
    };

    const handleAppointmentRejected = (data) => {
      if (data) {
        if (Array.isArray(data.activeQueue)) {
          setActiveQueue(data.activeQueue);
        }
        if (data.appointment) {
          setHistory((prev) => [
            data.appointment,
            ...prev.filter((h) => h.id !== data.appointment.id && h.id !== data.appointment.appointmentId)
          ]);
        }
        if (data.stats) {
          setDashboardStats(data.stats);
        }
      }
    };

    socket.on('office:statusUpdated', handleStatusUpdated);
    socket.on('office:availabilityUpdated', handleStatusUpdated);
    socket.on('queue:updated', handleQueueUpdated);
    socket.on('appointment:new', handleNewAppointment);
    socket.on('appointment:completed', handleAppointmentCompleted);
    socket.on('appointment:rejected', handleAppointmentRejected);

    return () => {
      socket.off('office:statusUpdated', handleStatusUpdated);
      socket.off('office:availabilityUpdated', handleStatusUpdated);
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('appointment:new', handleNewAppointment);
      socket.off('appointment:completed', handleAppointmentCompleted);
      socket.off('appointment:rejected', handleAppointmentRejected);
    };
  }, [adminToken, showToast]);

  // Persist locally for offline access
  useEffect(() => {
    localStorage.setItem('zp_office_online', JSON.stringify(isOnline));
  }, [isOnline]);

  useEffect(() => {
    localStorage.setItem('zp_active_queue', JSON.stringify(activeQueue));
  }, [activeQueue]);

  useEffect(() => {
    localStorage.setItem('zp_history', JSON.stringify(history));
  }, [history]);

  // 1. Office Status Toggle (Central Authority in Backend via Axios)
  const toggleOfficeStatus = async (newStatus) => {
    setIsActionLoading(true);
    try {
      setIsOnline(newStatus);
      const res = await officeService.updateOfficeStatus(newStatus, OFFICE_CODE);
      if (res && res.success) {
        setIsOnline(res.isOnline);
        showToast(
          res.isOnline
            ? 'Office is now ONLINE. Accepting appointment registrations.'
            : 'Office is now OFFLINE. New appointment registration paused.',
          res.isOnline ? 'success' : 'warning'
        );
      }
    } catch (err) {
      showToast(`Error updating office status: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  // 2. Submit new appointment from public form (Axios appointmentService)
  const submitAppointment = async (formData) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.submitPublicAppointment(formData, OFFICE_CODE);
      if (res && res.success && res.appointment) {
        const app = res.appointment;
        setActiveQueue((prev) => {
          if (prev.some((item) => item.id === app.id)) return prev;
          return [...prev, app];
        });
        showToast(`Appointment registered! Queue Token #${app.queuePosition}`, 'success');
        return app;
      }
      throw new Error(res?.message || 'Submission failed.');
    } catch (error) {
      if (error.code === 'OFFICE_OFFLINE' || error.status === 403) {
        setIsOnline(false);
      }
      throw error;
    } finally {
      setIsActionLoading(false);
    }
  };

  // 3. Admin marks appointment as Completed (FIFO queue advancement via Axios)
  const completeAppointment = async (id, remarks = '') => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.completeAppointment(id, remarks);
      if (res && res.success) {
        if (Array.isArray(res.activeQueue)) {
          setActiveQueue(res.activeQueue);
        } else {
          setActiveQueue((prev) => prev.filter((item) => item.id !== id && item.appointmentId !== id));
        }
        if (res.appointment) {
          setHistory((prev) => [res.appointment, ...prev.filter((h) => h.id !== id)]);
        }
        showToast(`Appointment ${id} completed. Queue updated.`, 'success');
        loadDashboardOverview();
      }
    } catch (err) {
      showToast(`Failed to complete appointment: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  // 4. Admin marks appointment as Rejected (FIFO queue advancement via Axios)
  const rejectAppointment = async (id, reason = '', remarks = '') => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.rejectAppointment(id, reason, remarks);
      if (res && res.success) {
        if (Array.isArray(res.activeQueue)) {
          setActiveQueue(res.activeQueue);
        } else {
          setActiveQueue((prev) => prev.filter((item) => item.id !== id && item.appointmentId !== id));
        }
        if (res.appointment) {
          setHistory((prev) => [res.appointment, ...prev.filter((h) => h.id !== id)]);
        }
        showToast(`Appointment ${id} rejected. Queue updated.`, 'warning');
        loadDashboardOverview();
      }
    } catch (err) {
      showToast(`Failed to reject appointment: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  // 5. Admin Authentication (Axios authService)
  const login = async (username, password) => {
    setIsActionLoading(true);
    try {
      const res = await authService.login(username, password);
      if (res && res.success && res.token) {
        setAdminToken(res.token);
        setAdminUser(res.user);
        showToast(`Login successful! Welcome, ${res.user.name}.`, 'success');
        await loadInitialData();
        return true;
      }
      return false;
    } catch (err) {
      showToast(err.message || 'Login failed. Please check credentials.', 'error');
      return false;
    } finally {
      setIsActionLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setAdminUser(null);
    setAdminToken('');
    showToast('Logged out successfully.', 'info');
  };

  // 6. Update Slot Duration (Axios settingsService)
  const updateSlotDuration = async (mins) => {
    const num = Number(mins);
    if (num > 0) {
      setSlotDuration(num);
      try {
        await settingsService.updateOfficeSettings({ appointmentDurationMinutes: num }, OFFICE_CODE);
        showToast(`Slot duration updated to ${num} minutes.`, 'info');
        loadInitialData();
      } catch (e) {
        showToast(`Slot duration updated locally to ${num} minutes.`, 'info');
      }
    }
  };

  // Reset to default mock data (Demo tool)
  const resetToMockData = () => {
    setActiveQueue(INITIAL_ACTIVE_APPOINTMENTS);
    setHistory(INITIAL_HISTORY_APPOINTMENTS);
    setSlotDuration(20);
    setIsOnline(true);
    showToast('Demo data reset to initial state.', 'info');
  };

  return (
    <QueueContext.Provider
      value={{
        officeCode: OFFICE_CODE,
        isOnline,
        toggleOfficeStatus,
        slotDuration,
        updateSlotDuration,
        activeQueue,
        history,
        setHistory,
        dashboardStats,
        loadDashboardOverview,
        isLoading,
        isActionLoading,
        submitAppointment,
        completeAppointment,
        rejectAppointment,
        adminUser,
        adminToken,
        login,
        logout,
        resetToMockData,
        isNetworkOnline,
        toast,
        showToast,
        closeToast
      }}
    >
      {children}
    </QueueContext.Provider>
  );
};

export const useQueue = () => {
  const context = useContext(QueueContext);
  if (!context) {
    throw new Error('useQueue must be used within a QueueProvider');
  }
  return context;
};
