/**
 * Legacy API compatibility layer
 * Powered by Axios services (src/api)
 */
import {
  authService,
  appointmentService,
  historyService,
  officeService,
  settingsService,
  socket
} from '../api';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export { socket };

export const fetchPublicOfficeStatus = (officeCode) =>
  officeService.getPublicOfficeStatus(officeCode);

export const fetchAdminOfficeStatus = (_token, officeCode) =>
  officeService.getAdminOfficeStatus(officeCode);

export const updateOfficeStatusApi = (isOnline, _token, officeCode) =>
  officeService.updateOfficeStatus(isOnline, officeCode);

export const updateOfficeSettingsApi = (settingsData, _token, officeCode) =>
  settingsService.updateOfficeSettings(settingsData, officeCode);

export const submitPublicAppointmentApi = (formData, officeCode) =>
  appointmentService.submitPublicAppointment(formData, officeCode);

export const fetchPublicAppointmentStatusApi = (appointmentId, token) =>
  appointmentService.getPublicAppointmentStatus(appointmentId, token);

export const adminLoginApi = (username, password) =>
  authService.login(username, password);

export const fetchActiveQueueApi = (_token, officeCode) =>
  appointmentService.getActiveAppointments(officeCode);

export const completeAppointmentApi = (appointmentId, remarks, _token) =>
  appointmentService.completeAppointment(appointmentId, remarks);

export const rejectAppointmentApi = (appointmentId, reason, remarks, _token) =>
  appointmentService.rejectAppointment(appointmentId, reason, remarks);

export const fetchHistoryApi = (params, _token, officeCode) =>
  historyService.getHistory(params, officeCode);
