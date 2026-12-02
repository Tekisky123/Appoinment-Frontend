import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

export const appointmentService = {
  async submitPublicAppointment(formData, officeCode = DEFAULT_OFFICE) {
    return axiosInstance.post('/public/appointments', {
      ...formData,
      officeCode
    });
  },

  async getPublicAppointmentStatus(appointmentId, trackingToken = '') {
    const cleanId = encodeURIComponent(String(appointmentId || '').trim().toUpperCase());
    const query = trackingToken ? `?token=${encodeURIComponent(trackingToken)}` : '';
    return axiosInstance.get(`/public/appointments/${cleanId}/status${query}`);
  },

  async getVapidPublicKey() {
    return axiosInstance.get('/public/push/vapid-key');
  },

  async subscribePush(appointmentId, subscription) {
    const cleanId = encodeURIComponent(String(appointmentId || '').trim().toUpperCase());
    return axiosInstance.post(`/public/appointments/${cleanId}/subscribe-push`, { subscription });
  },

  async getActiveAppointments(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/admin/appointments/active?officeCode=${officeCode}`);
  },

  async getAllAppointments(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/admin/appointments?officeCode=${officeCode}`);
  },

  async createAdminWalkIn(formData, officeCode = DEFAULT_OFFICE) {
    return axiosInstance.post('/admin/appointments', {
      ...formData,
      officeCode
    });
  },

  async getAppointmentById(id) {
    return axiosInstance.get(`/admin/appointments/${id}`);
  },

  async completeAppointment(id, remarks = '') {
    return axiosInstance.patch(`/admin/appointments/${id}/complete`, { remarks });
  },

  async rejectAppointment(id, reason = '', remarks = '') {
    return axiosInstance.patch(`/admin/appointments/${id}/reject`, { reason, remarks });
  },

  async rescheduleAppointment(id, payload = {}) {
    return axiosInstance.patch(`/admin/appointments/${id}/reschedule`, payload);
  },

  async extendAppointmentTime(id, minutes = 5) {
    return axiosInstance.patch(`/admin/appointments/${id}/extend-time`, { minutes });
  },

  async addAppointmentRemarks(id, text) {
    return axiosInstance.patch(`/admin/appointments/${id}/remarks`, { text });
  }
};

export default appointmentService;
