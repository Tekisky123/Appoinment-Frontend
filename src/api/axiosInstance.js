import axios from 'axios';

// Get backend API Base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Centralized Axios instance with timeout and standard headers
 */
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

/**
 * Request Interceptor: Automatically attaches the JWT access token from localStorage
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('zp_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor: Standardized error handling and session eviction on 401
 */
axiosInstance.interceptors.response.use(
  (response) => {
    // Return payload directly for clean service usage
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    let message = 'An unexpected error occurred. Please try again.';

    if (error.code === 'ECONNABORTED') {
      message = 'Request timed out. Please check your network connection.';
    } else if (!error.response) {
      message = 'Network error: Unable to reach the server. Please check your internet connection.';
    } else if (status === 401) {
      message = data?.message || 'Session expired or unauthorized. Please log in again.';

      // Secure session cleanup on token invalidation
      localStorage.removeItem('zp_admin_token');
      localStorage.removeItem('zp_admin_user');

      // Dispatch session expired event for React context synchronization
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('zp:auth:expired'));

        // Redirect to admin login if not already on the login page
        if (!window.location.pathname.includes('/admin/login')) {
          window.location.href = '/admin/login';
        }
      }
    } else if (status === 403) {
      message = data?.message || 'Access denied or office is currently offline.';
    } else if (status === 404) {
      message = data?.message || 'Requested resource was not found.';
    } else if (status === 422 || status === 400) {
      message = data?.message || 'Validation error. Please verify the entered details.';
    } else if (status >= 500) {
      message = data?.message || 'Internal server error. The IT team has been notified.';
    }

    // Enhance the error object
    const enhancedError = new Error(message);
    enhancedError.status = status;
    enhancedError.code = data?.code || error.code;
    enhancedError.details = data;

    return Promise.reject(enhancedError);
  }
);

export default axiosInstance;
