import axiosInstance from './axiosInstance';

/**
 * Admin Authentication Service
 */
export const authService = {
  /**
   * Log in admin user
   * @param {string|object} credentials - { email, password } or username string
   * @param {string} [password]
   */
  async login(credentials, password) {
    const payload = typeof credentials === 'string'
      ? { email: credentials, username: credentials, password }
      : {
          email: credentials.email || credentials.username,
          username: credentials.username || credentials.email,
          password: credentials.password
        };

    // Try POST /admin/login
    try {
      const res = await axiosInstance.post('/admin/login', payload);
      if (res.token) {
        localStorage.setItem('zp_admin_token', res.token);
        localStorage.setItem('zp_admin_user', JSON.stringify(res.user));
      }
      return res;
    } catch (err) {
      // Fallback to /auth/login if /admin/login is intercepted
      const res = await axiosInstance.post('/auth/login', payload);
      if (res.token) {
        localStorage.setItem('zp_admin_token', res.token);
        localStorage.setItem('zp_admin_user', JSON.stringify(res.user));
      }
      return res;
    }
  },

  /**
   * Get current authenticated admin profile
   */
  async getCurrentUser() {
    return axiosInstance.get('/auth/me');
  },

  /**
   * Log out admin user and wipe stored tokens
   */
  logout() {
    localStorage.removeItem('zp_admin_token');
    localStorage.removeItem('zp_admin_user');
  },

  /**
   * Check if an admin token exists
   */
  isAuthenticated() {
    return Boolean(localStorage.getItem('zp_admin_token'));
  },

  /**
   * Get stored admin token
   */
  getToken() {
    return localStorage.getItem('zp_admin_token') || '';
  },

  /**
   * Get stored admin user profile
   */
  getStoredUser() {
    const saved = localStorage.getItem('zp_admin_user');
    return saved ? JSON.parse(saved) : null;
  }
};

export default authService;
