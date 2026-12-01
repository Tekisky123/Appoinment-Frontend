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

const QueueContext = createContext();

const OFFICE_CODE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

export const QueueProvider = ({ children }) => {
  // Office Online / Offline Status
  const [isOnline, setIsOnline] = useState(true);

  // Slot duration in minutes
  const [slotDuration, setSlotDuration] = useState(20);

  // Active FIFO Queue (100% real MongoDB data only)
  const [activeQueue, setActiveQueue] = useState([]);

  // History (Completed & Rejected - 100% real MongoDB data only)
  const [history, setHistory] = useState([]);

  // Dashboard Summary Statistics from Backend
  const [dashboardStats, setDashboardStats] = useState({
    todayTotal: 0,
    activeQueue: 0,
    completed: 0,
    rejected: 0,
    nextPosition: 1
  });

  // Real-time Notifications List with historical deduplication
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('zp_notifications');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      // Clean up any existing duplicate entries
      const seen = new Set();
      return parsed.filter((n) => {
        const timeKey = n.timestamp ? Math.floor(new Date(n.timestamp).getTime() / 5000) : 0;
        const key = `${n.title}_${n.message}_${timeKey}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    } catch {
      return [];
    }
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

  // Add a notification with deduplication (ignores identical notifications arriving within 3 seconds)
  const addNotification = useCallback(({ type = 'system', title, message, link = '/admin/appointments' }) => {
    setNotifications((prev) => {
      const now = Date.now();
      const isDuplicate = prev.some((n) => {
        const timeDiff = now - (n.timestamp ? new Date(n.timestamp).getTime() : 0);
        return n.title === title && n.message === message && timeDiff < 3000;
      });

      if (isDuplicate) {
        return prev;
      }

      const newNotif = {
        id: 'notif_' + now + '_' + Math.random().toString(36).substring(2, 6),
        type,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        link
      };
      return [newNotif, ...prev.slice(0, 49)];
    });
  }, []);

  // Mark single notification as read
  const markNotificationAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  // Mark all notifications as read
  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Clear all notifications
  const clearNotifications = useCallback(() => {
    setNotifications([]);
    localStorage.removeItem('zp_notifications');
  }, []);

  // Unread notifications count
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  // Persist notifications to storage
  useEffect(() => {
    localStorage.setItem('zp_notifications', JSON.stringify(notifications));
  }, [notifications]);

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

  // Load initial office status, active queue, and history from real backend MongoDB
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

      // 2. If authenticated, fetch real active queue, history & dashboard stats via Axios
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
          setActiveQueue([]);
        }

        if (historyRes.status === 'fulfilled' && historyRes.value?.success) {
          setHistory(historyRes.value.history || []);
        } else {
          setHistory([]);
        }

        if (dashRes.status === 'fulfilled' && dashRes.value?.success && dashRes.value?.stats) {
          setDashboardStats(dashRes.value.stats);
        }
      } else {
        setActiveQueue([]);
        setHistory([]);
      }
    } catch (err) {
      console.warn('[QueueContext] Backend fetch notice:', err.message);
      setActiveQueue([]);
      setHistory([]);
    } finally {
      setIsLoading(false);
    }
  }, [adminToken, slotDuration]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Real-Time Socket.IO event listeners & automatic live notification triggers
  useEffect(() => {
    if (adminToken) {
      socket.emit('join:admin');
    }

    const handleStatusUpdated = (data) => {
      if (data && typeof data.isOnline === 'boolean') {
        setIsOnline(data.isOnline);
        const statusMsg = data.isOnline
          ? 'कार्यालय सुरू झाले आहे (Accepting Appointments).'
          : 'कार्यालय बंद करण्यात आले आहे (Submissions Disabled).';

        showToast(statusMsg, data.isOnline ? 'success' : 'warning');
        addNotification({
          type: 'office_status',
          title: 'कार्यालय स्थिती (Office Status)',
          message: statusMsg,
          link: '/admin/settings'
        });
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

        const notifMsg = `${data.appointment.applicantName} (टोकन #${data.appointment.currentQueuePosition || data.appointment.queuePosition || 1}) - ${data.appointment.reason || 'भेट नोंदणी'}`;

        showToast(`New appointment: ${data.appointment.applicantName}`, 'info');
        addNotification({
          type: 'appointment_new',
          title: 'नवीन भेट अर्ज (New Appointment)',
          message: notifMsg,
          link: '/admin/appointments'
        });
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

          addNotification({
            type: 'appointment_completed',
            title: 'भेट पूर्ण (Appointment Completed)',
            message: `${data.appointment.applicantName} यांची भेट यशस्वीरित्या पूर्ण झाली.`,
            link: '/admin/history'
          });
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

          addNotification({
            type: 'appointment_rejected',
            title: 'अर्ज नाकारला (Appointment Rejected)',
            message: `${data.appointment.applicantName} चा अर्ज नाकारला (${data.appointment.rejectionReason || 'अपात्र'})`,
            link: '/admin/history'
          });
        }
        if (data.stats) {
          setDashboardStats(data.stats);
        }
      }
    };

    const handleAppointmentRescheduled = (data) => {
      if (data) {
        if (Array.isArray(data.activeQueue)) {
          setActiveQueue(data.activeQueue);
        }
        if (data.appointment) {
          setHistory((prev) => [
            data.appointment,
            ...prev.filter((h) => h.id !== data.appointment.id && h.id !== data.appointment.appointmentId)
          ]);

          addNotification({
            type: 'appointment_rescheduled',
            title: 'भेट उद्यासाठी पुनर्नियोजित (Appointment Rescheduled)',
            message: `${data.appointment.applicantName} यांची भेट उद्यासाठी (${data.rescheduledToDate || 'उद्या'}) पुनर्नियोजित केली.`,
            link: '/admin/history'
          });
        }
        if (data.stats) {
          setDashboardStats(data.stats);
        }
      }
    };

    socket.on('office:statusUpdated', handleStatusUpdated);
    socket.on('queue:updated', handleQueueUpdated);
    socket.on('appointment:new', handleNewAppointment);
    socket.on('appointment:completed', handleAppointmentCompleted);
    socket.on('appointment:rejected', handleAppointmentRejected);
    socket.on('appointment:rescheduled', handleAppointmentRescheduled);

    return () => {
      socket.off('office:statusUpdated', handleStatusUpdated);
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('appointment:new', handleNewAppointment);
      socket.off('appointment:completed', handleAppointmentCompleted);
      socket.off('appointment:rejected', handleAppointmentRejected);
      socket.off('appointment:rescheduled', handleAppointmentRescheduled);
    };
  }, [adminToken, showToast, addNotification]);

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
        const app = { ...res.appointment, trackingToken: res.trackingToken };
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

  // 4b. Admin Reschedules Appointment / Come Tomorrow
  const rescheduleAppointment = async (id, rescheduledToDate, rescheduleMessage, remarks) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.rescheduleAppointment(id, rescheduledToDate, rescheduleMessage, remarks);
      if (res && res.success) {
        if (Array.isArray(res.activeQueue)) {
          setActiveQueue(res.activeQueue);
        } else {
          setActiveQueue((prev) => prev.filter((item) => item.id !== id && item.appointmentId !== id));
        }
        if (res.appointment) {
          setHistory((prev) => [res.appointment, ...prev.filter((h) => h.id !== id)]);
        }
        showToast(`Appointment ${id} rescheduled for ${rescheduledToDate || 'tomorrow'}.`, 'info');
        loadDashboardOverview();
        return res;
      }
    } catch (err) {
      showToast(`Failed to reschedule appointment: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  // 4b. Admin extends/increases appointment time by +5 minutes
  const extendAppointmentTime = async (id, minutes = 5) => {
    setIsActionLoading(true);
    try {
      const res = await appointmentService.extendAppointmentTime(id, minutes);
      if (res && res.success) {
        if (Array.isArray(res.activeQueue)) {
          setActiveQueue(res.activeQueue);
        }
        if (res.stats) {
          setDashboardStats(res.stats);
        }
        showToast(`Appointment ${id} time extended by +${minutes} min.`, 'success');
        return res;
      }
    } catch (err) {
      showToast(`Failed to extend time: ${err.message}`, 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  // 5. Admin Authentication (Axios authService - 100% Real API)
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
        rescheduleAppointment,
        extendAppointmentTime,
        adminUser,
        adminToken,
        login,
        logout,
        notifications,
        unreadNotificationsCount,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotifications,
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
