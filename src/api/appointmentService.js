import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

/**
 * Public and Admin Appointments Service
 */
export const appointmentService = {
  // ==================== PUBLIC ENDPOINTS ==================== //

  /**
   * Citizen submits new appointment request (via QR portal)
   * @param {object} formData
   * @param {string} [officeCode]
   */
  async submitPublicAppointment(formData, officeCode = DEFAULT_OFFICE) {
    return axiosInstance.post('/public/appointments', {
      ...formData,
      officeCode
    });
  },

  /**
   * Citizen checks live appointment queue status
   * @param {string} appointmentId
   * @param {string} [trackingToken]
   */
  async getPublicAppointmentStatus(appointmentId, trackingToken = '') {
    const query = trackingToken ? `?token=${encodeURIComponent(trackingToken)}` : '';
    return axiosInstance.get(`/public/appointments/${appointmentId}/status${query}`);
  },

  /**
   * Fetch Web Push VAPID public key from backend
   */
  async getVapidPublicKey() {
    return axiosInstance.get('/public/push/vapid-key');
  },

  /**
   * Subscribe citizen device for Web Push notifications (wakes lock screen / closed tab)
   * @param {string} appointmentId
   * @param {object} subscription
   */
  async subscribePushNotifications(appointmentId, subscription) {
    return axiosInstance.post(`/public/appointments/${appointmentId}/subscribe-push`, {
      subscription
    });
  },

  // ==================== ADMIN ENDPOINTS ==================== //

  /**
   * Get active FIFO queue appointments for CEO Office
   * @param {string} [officeCode]
   */
  async getActiveAppointments(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/admin/appointments/active?officeCode=${officeCode}`);
  },

  /**
   * Get all appointments (alias for active queue)
   * @param {string} [officeCode]
   */
  async getAllAppointments(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/admin/appointments?officeCode=${officeCode}`);
  },

  /**
   * Get details of a single appointment by ID
   * @param {string} id
   */
  async getAppointmentById(id) {
    return axiosInstance.get(`/admin/appointments/${id}`);
  },

  /**
   * Mark appointment as Completed (advances FIFO queue)
   * @param {string} id
   * @param {string} [remarks]
   */
  async completeAppointment(id, remarks = '') {
    return axiosInstance.patch(`/admin/appointments/${id}/complete`, { remarks });
  },

  /**
   * Mark appointment as Rejected (advances FIFO queue)
   * @param {string} id
   * @param {string} reason
   * @param {string} [remarks]
   */
  async rejectAppointment(id, reason = '', remarks = '') {
    return axiosInstance.patch(`/admin/appointments/${id}/reject`, { reason, remarks });
  },

  /**
   * Reschedule appointment / Come Tomorrow (advances FIFO queue)
   * @param {string} id
   * @param {string} rescheduledToDate
   * @param {string} rescheduleMessage
   * @param {string} [remarks]
   */
  async rescheduleAppointment(id, rescheduledToDate = '', rescheduleMessage = '', remarks = '') {
    return axiosInstance.patch(`/admin/appointments/${id}/reschedule`, {
      rescheduledToDate,
      rescheduleMessage,
      remarks
    });
  },

  /**
   * Extend/Increase appointment time by specified minutes (default +5 minutes)
   * @param {string} id
   * @param {number} [minutes]
   */
  async extendAppointmentTime(id, minutes = 5) {
    return axiosInstance.patch(`/admin/appointments/${id}/extend-time`, { minutes });
  },

  /**
   * Add internal CEO Office remarks to an appointment
   * @param {string} id
   * @param {string} text
   */
  async addAppointmentRemarks(id, text) {
    return axiosInstance.patch(`/admin/appointments/${id}/remarks`, { text });
  }
};

export default appointmentService;
