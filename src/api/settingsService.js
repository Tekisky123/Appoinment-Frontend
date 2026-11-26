import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

/**
 * Office Settings Service
 */
export const settingsService = {
  /**
   * Update CEO Office configuration (slot duration, timings, helpline)
   * @param {object} settingsData
   * @param {string} [officeCode]
   */
  async updateOfficeSettings(settingsData, officeCode = DEFAULT_OFFICE) {
    return axiosInstance.patch('/admin/settings', {
      ...settingsData,
      officeCode
    });
  }
};

export default settingsService;
