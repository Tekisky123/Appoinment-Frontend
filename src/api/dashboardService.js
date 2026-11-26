import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

/**
 * Dashboard Service
 */
export const dashboardService = {
  /**
   * Fetch real-time dashboard statistics and active spotlight
   * @param {string} [officeCode]
   */
  async getDashboardOverview(officeCode = DEFAULT_OFFICE) {
    return axiosInstance.get(`/admin/dashboard?officeCode=${officeCode}`);
  }
};

export default dashboardService;
