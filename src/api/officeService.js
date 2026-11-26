import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

/**
 * Office Availability & Status Service
 */
export const officeService = {
  /**
   * Public: Check if the office is accepting appointments
   * @param {string} [officeCode]
   */
  async getPublicOfficeStatus(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/public/office-status?officeCode=${officeCode}`);
  },

  /**
   * Admin: Get office availability and settings
   * @param {string} [officeCode]
   */
  async getAdminOfficeStatus(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/admin/office-status?officeCode=${officeCode}`);
  },

  /**
   * Admin: Toggle office status between ONLINE (Accepting) and OFFLINE (Unavailable)
   * @param {boolean} isOnline
   * @param {string} [officeCode]
   */
  async updateOfficeStatus(isOnline, officeCode = DEFAULT_OFFICE) {
    return axiosInstance.patch('/admin/office-status', {
      isOnline,
      officeCode
    });
  }
};

export default officeService;
