import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  authService,
  dashboardService,
  appointmentService,
  historyService,
  officeService,
  settingsService,
  socket
} from '../api';

const QueueContext = createContext();

const OFFICE_CODE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

export const QueueProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [officeStatusLoaded, setOfficeStatusLoaded] = useState(false);
  const [slotDuration, setSlotDuration] = useState(20);
  const [officeSettings, setOfficeSettings] = useState({
    officeCode: OFFICE_CODE,
    officeName: 'Zilla Parishad Nanded - CEO Office',
    officeNameMr: 'जिल्हा परिषद नांदेड - मुख्य कार्यकारी अधिकारी कार्यालय',
    openingTime: '14:00',
    closingTime: '17:30',
    appointmentDurationMinutes: 20,
    helpline: '02462-234567',
    maxDailyQueue: 50,
    activeQueueCount: 0,
    autoRolloverEnabled: true,
    autoCloseAtClosingTime: false,
    autoOpenAtOpeningTime: false,
    lastRolloverDate: '',
    lastCronRunAt: null,
    lastCronStatus: ''
  });

  const [activeQueue, setActiveQueue] = useState([]);
  const [history, setHistory] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    todayTotal: 0,
    activeQueue: 0,
    completed: 0,
    rejected: 0,
    expired: 0,
    nextPosition: 1
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const [adminUser, setAdminUser] = useState(() => authService.getStoredUser());
  const [adminToken, setAdminToken] = useState(() => authService.getToken());

  const [isNetworkOnline, setIsNetworkOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4000);
  }, []);

  const closeToast = () => setToast(null);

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

  useEffect(() => {
    const handleAuthExpired = () => {
      setAdminUser(null);
      setAdminToken('');
      showToast('Session expired. Please log in again.', 'warning');
    };

    window.addEventListener('zp:auth:expired', handleAuthExpired);
    return () => window.removeEventListener('zp:auth:expired', handleAuthExpired);
  }, [showToast]);

  const refreshOfficeStatus = useCallback(async () => {
    try {
      const officeRes = await officeService.getPublicOfficeStatus(OFFICE_CODE);
      if (officeRes && officeRes.success) {
        setIsOnline(Boolean(officeRes.isOnline));
        if (officeRes.appointmentDurationMinutes) {
          setSlotDuration(officeRes.appointmentDurationMinutes);
        }
        setOfficeSettings((prev) => ({
          ...prev,
          officeName: officeRes.officeName ?? prev.officeName,
          officeNameMr: officeRes.officeNameMr ?? prev.officeNameMr,
          openingTime: officeRes.openingTime ?? prev.openingTime,
          closingTime: officeRes.closingTime ?? prev.closingTime,
          appointmentDurationMinutes: officeRes.appointmentDurationMinutes ?? prev.appointmentDurationMinutes,
          helpline: officeRes.helpline ?? prev.helpline,
          maxDailyQueue: officeRes.maxDailyQueue ?? prev.maxDailyQueue,
          activeQueueCount: officeRes.activeQueueCount ?? prev.activeQueueCount
        }));
        setOfficeStatusLoaded(true);
        setLastSyncedAt(new Date());
        return Boolean(officeRes.isOnline);
      }
    } catch (err) {
      console.warn('[QueueContext] Office status sync notice:', err.message);
    } finally {
      setOfficeStatusLoaded(true);
    }
    return isOnline;
  }, [isOnline]);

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

  const refreshAdminData = useCallback(async ({ silent = false } = {}) => {
    if (!adminToken) return;
    if (!silent) setIsLoading(true);
    try {
      const [officeAdminRes, queueRes, historyRes] = await Promise.allSettled([
        officeService.getAdminOfficeStatus(OFFICE_CODE),
        appointmentService.getActiveAppointments(OFFICE_CODE),
        historyService.getHistory({ limit: 150 }, OFFICE_CODE)
      ]);

      if (officeAdminRes.status === 'fulfilled' && officeAdminRes.value?.success) {
        const val = officeAdminRes.value;
        setIsOnline(Boolean(val.isOnline));
        if (val.settings) {
          setOfficeSettings((prev) => ({ ...prev, ...val.settings }));
          if (val.settings.appointmentDurationMinutes) {
            setSlotDuration(val.settings.appointmentDurationMinutes);
          }
        }
        if (val.stats) setDashboardStats(val.stats);
      }

      if (queueRes.status === 'fulfilled' && queueRes.value?.success) {
        setActiveQueue(queueRes.value.activeQueue || []);
        if (queueRes.value.stats) setDashboardStats(queueRes.value.stats);
      }

      if (historyRes.status === 'fulfilled' && historyRes.value?.success) {
        setHistory(historyRes.value.history || []);
      }

      setOfficeStatusLoaded(true);
      setLastSyncedAt(new Date());
    } catch (err) {
      console.warn('[QueueContext] Admin sync notice:', err.message);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [adminToken]);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      await refreshOfficeStatus();
      if (adminToken) {
        await refreshAdminData({ silent: true });
      }
    } finally {
      setIsLoading(false);
    }
  }, [adminToken, refreshOfficeStatus, refreshAdminData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadInitialData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadInitialData]);

  // Adaptive visibility-aware polling (essential for Vercel Serverless where WebSockets do not persist)
  useEffect(() => {
    const intervalMs = adminToken ? 6000 : 12000;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      if (adminToken) {
        refreshAdminData({ silent: true });
      } else {
        refreshOfficeStatus();
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [adminToken, refreshAdminData, refreshOfficeStatus]);

  // Real-Time Socket.IO listeners (active when connected to a Node.js server / localhost)
  useEffect(() => {
    if (adminToken) {
      socket.emit('join:admin');
    }

    const handleStatusUpdated = (data) => {
      if (data && typeof data.isOnline === 'boolean') {
        setIsOnline(data.isOnline);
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
          `New appointment: ${data.appointment.applicantName} (Token #${data.appointment.queuePosition || data.appointment.currentQueuePosition})`,
          'info'
        );
      }
    };

    const handleAppointmentResolved = (data) => {
      if (data) {
        if (Array.isArray(data.activeQueue)) {
          setActiveQueue(data.activeQueue);
        }
        if (data.appointment) {
          setHistory((prev) => [
            data.appointment,
            ...prev.filter((h) => h.id !== data.appointment.id && h.appointmentId !== data.appointment.appointmentId)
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
    socket.on('appointment:completed', handleAppointmentResolved);
    socket.on('appointment:rejected', handleAppointmentResolved);
    socket.on('appointment:rescheduled', handleAppointmentResolved);

    return () => {
      socket.off('office:statusUpdated', handleStatusUpdated);
      socket.off('office:availabilityUpdated', handleStatusUpdated);
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('appointment:new', handleNewAppointment);
      socket.off('appointment:completed', handleAppointmentResolved);
      socket.off('appointment:rejected', handleAppointmentResolved);
      socket.off('appointment:rescheduled', handleAppointmentResolved);
    };
  }, [adminToken, showToast]);

  const toggleOfficeStatus = async (newStatus) => {
    setIsActionLoading(true);
    const previous = isOnline;
    try {
      setIsOnline(newStatus);
      const res = await officeService.updateOfficeStatus(newStatus, OFFICE_CODE);
      if (res && res.success) {
        setIsOnline(res.isOnline);
        if (res.settings) setOfficeSettings((prev) => ({ ...prev, ...res.settings }));
        if (res.stats) setDashboardStats(res.stats);
        showToast(
          res.isOnline
            ? 'Office is now ONLINE. Accepting appointment registrations.'
            : 'Office is now OFFLINE. New registrations paused.',
          res.isOnline ? 'success' : 'warning'
        );
      }
    } catch (err) {
      setIsOnline(previous);
      showToast(`Error updating office status: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const submitAppointment = async (formData) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.submitPublicAppointment(formData, OFFICE_CODE);
      if (res && res.success && res.appointment) {
        const app = {
          ...res.appointment,
          trackingToken: res.trackingToken || ''
        };
        showToast(`Token generated: ${app.appointmentId || app.id}`, 'success');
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

  const createWalkInAppointment = async (formData) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.createAdminWalkIn(formData, OFFICE_CODE);
      if (res && res.success && res.appointment) {
        await refreshAdminData({ silent: true });
        showToast(`Walk-in token ${res.appointment.appointmentId} issued.`, 'success');
        return res.appointment;
      }
      throw new Error(res?.message || 'Walk-in registration failed.');
    } catch (err) {
      showToast(err.message || 'Failed to register walk-in.', 'error');
      throw err;
    } finally {
      setIsActionLoading(false);
    }
  };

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
          setHistory((prev) => [
            res.appointment,
            ...prev.filter((h) => h.id !== id && h.appointmentId !== id)
          ]);
        }
        if (res.stats) setDashboardStats(res.stats);
        showToast(`Appointment ${id} completed. Queue updated.`, 'success');
      }
    } catch (err) {
      showToast(`Failed to complete appointment: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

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
          setHistory((prev) => [
            res.appointment,
            ...prev.filter((h) => h.id !== id && h.appointmentId !== id)
          ]);
        }
        if (res.stats) setDashboardStats(res.stats);
        showToast(`Appointment ${id} rejected. Queue updated.`, 'warning');
      }
    } catch (err) {
      showToast(`Failed to reject appointment: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const addRemarks = async (id, text) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.addAppointmentRemarks(id, text);
      if (res && res.success && res.appointment) {
        setActiveQueue((prev) =>
          prev.map((item) => (item.id === id || item.appointmentId === id ? res.appointment : item))
        );
        showToast('Internal remark saved.', 'success');
        return res.appointment;
      }
    } catch (err) {
      showToast(`Failed to save remark: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const rescheduleAppointment = async (id, rescheduleMessage = '', rescheduledToDate = '') => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.rescheduleAppointment(id, {
        rescheduleMessage,
        rescheduledToDate
      });
      if (res && res.success) {
        if (Array.isArray(res.activeQueue)) {
          setActiveQueue(res.activeQueue);
        } else {
          setActiveQueue((prev) => prev.filter((item) => item.id !== id && item.appointmentId !== id));
        }
        if (res.appointment) {
          setHistory((prev) => [
            res.appointment,
            ...prev.filter((h) => h.id !== id && h.appointmentId !== id)
          ]);
        }
        if (res.stats) setDashboardStats(res.stats);
        showToast(`Appointment ${id} rescheduled.`, 'info');
      }
    } catch (err) {
      showToast(`Failed to reschedule appointment: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const extendAppointmentTime = async (id, minutes = 5) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.extendAppointmentTime(id, minutes);
      if (res && res.success) {
        if (Array.isArray(res.activeQueue)) {
          setActiveQueue(res.activeQueue);
        }
        if (res.stats) setDashboardStats(res.stats);
        showToast(`Extended ${id} slot by +${minutes} min.`, 'success');
      }
    } catch (err) {
      showToast(`Failed to extend time: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const login = async (username, password) => {
    setIsActionLoading(true);
    try {
      const res = await authService.login(username, password);
      if (res && res.success && res.token) {
        setAdminToken(res.token);
        setAdminUser(res.user);
        showToast(`Signed in as ${res.user.name}`, 'success');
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
    setActiveQueue([]);
    setHistory([]);
    showToast('Signed out successfully.', 'info');
  };

  const updateSettings = async (settingsPayload) => {
    setIsActionLoading(true);
    try {
      const res = await settingsService.updateOfficeSettings(settingsPayload, OFFICE_CODE);
      if (res && res.success && res.settings) {
        setOfficeSettings((prev) => ({ ...prev, ...res.settings }));
        if (res.settings.appointmentDurationMinutes) {
          setSlotDuration(res.settings.appointmentDurationMinutes);
        }
        await refreshAdminData({ silent: true });
        showToast('Office settings saved.', 'success');
        return res.settings;
      }
    } catch (err) {
      showToast(`Failed to update settings: ${err.message}`, 'error');
      throw err;
    } finally {
      setIsActionLoading(false);
    }
  };

  const updateSlotDuration = async (mins) => {
    const num = Number(mins);
    if (num >= 5) {
      return updateSettings({ appointmentDurationMinutes: num });
    }
  };

  return (
    <QueueContext.Provider
      value={{
        officeCode: OFFICE_CODE,
        isOnline,
        officeStatusLoaded,
        officeSettings,
        toggleOfficeStatus,
        slotDuration,
        updateSlotDuration,
        updateSettings,
        activeQueue,
        history,
        setHistory,
        dashboardStats,
        loadDashboardOverview,
        refreshOfficeStatus,
        refreshAdminData,
        lastSyncedAt,
        isLoading,
        isActionLoading,
        submitAppointment,
        createWalkInAppointment,
        completeAppointment,
        rejectAppointment,
        rescheduleAppointment,
        extendAppointmentTime,
        addRemarks,
        adminUser,
        adminToken,
        login,
        logout,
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
