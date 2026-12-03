import axiosInstance from './axiosInstance';

const isTokenExpired = (token) => {
  if (!token || typeof token !== 'string') return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    if (!payload || !payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
};

export const authService = {
  async login(credentials, password) {
    const payload =
      typeof credentials === 'string'
        ? { email: credentials, username: credentials, password }
        : {
            email: credentials.email || credentials.username,
            username: credentials.username || credentials.email,
            password: credentials.password
          };

    try {
      const res = await axiosInstance.post('/admin/login', payload);
      if (res.token) {
        localStorage.setItem('zp_admin_token', res.token);
        localStorage.setItem('zp_admin_user', JSON.stringify(res.user));
      }
      return res;
    } catch {
      const res = await axiosInstance.post('/auth/login', payload);
      if (res.token) {
        localStorage.setItem('zp_admin_token', res.token);
        localStorage.setItem('zp_admin_user', JSON.stringify(res.user));
      }
      return res;
    }
  },

  async getCurrentUser() {
    return axiosInstance.get('/auth/me');
  },

  logout() {
    localStorage.removeItem('zp_admin_token');
    localStorage.removeItem('zp_admin_user');
  },

  isAuthenticated() {
    return Boolean(this.getToken());
  },

  getToken() {
    const token = localStorage.getItem('zp_admin_token') || '';
    if (!token || isTokenExpired(token)) {
      this.logout();
      return '';
    }
    return token;
  },

  getStoredUser() {
    const token = this.getToken();
    if (!token) return null;
    try {
      const saved = localStorage.getItem('zp_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      this.logout();
      return null;
    }
  }
};

export default authService;
