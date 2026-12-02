import axiosInstance from './axiosInstance';

const DEFAULT_OFFICE = import.meta.env.VITE_DEFAULT_OFFICE_CODE || 'zp-ceo-nanded';

export const settingsService = {
  async updateOfficeSettings(settingsData, officeCode = DEFAULT_OFFICE) {
    return axiosInstance.patch('/admin/settings', {
      ...settingsData,
      officeCode
    });
  },

  async getCronLogs(officeCode = DEFAULT_OFFICE, limit = 15) {
    return axiosInstance.get(`/admin/cron/logs?officeCode=${officeCode}&limit=${limit}`);
  },

  async runDailyMaintenance(officeCode = DEFAULT_OFFICE, force = false) {
    return axiosInstance.post('/admin/cron/run', {
      officeCode,
      force
    });
  }
};

export default settingsService;
