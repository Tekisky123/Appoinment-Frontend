import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

/**
 * Appointment History Service
 */
export const historyService = {
  /**
   * Fetch appointment history with filters
   * @param {object} [params] - { status, search, startDate, endDate, limit }
   * @param {string} [officeCode]
   */
  async getHistory(params = {}, officeCode = DEFAULT_OFFICE) {
    const cleanParams = { ...params, officeCode };
    // Remove empty keys
    Object.keys(cleanParams).forEach((key) => {
      if (cleanParams[key] === '' || cleanParams[key] === null || cleanParams[key] === undefined) {
        delete cleanParams[key];
      }
    });

    const query = new URLSearchParams(cleanParams).toString();
    return axiosInstance.get(`/admin/history?${query}`);
  },

  /**
   * Fetch a single history appointment record by ID
   * @param {string} id
   */
  async getHistoryById(id) {
    return axiosInstance.get(`/admin/history/${id}`);
  }
};

export default historyService;
