import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Proxied via Vite config to avoid CORS in local dev
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Always clean storage on 401
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('user');

      const isLoginPage = window.location.pathname.includes('/login');
      const isRegisterPage = window.location.pathname.includes('/register');
      const isInitialProfileCheck = originalRequest.url?.includes('/auth/profile');

      // Only force-redirect to expired page if:
      // - Not already on login/register
      // - AND this is NOT the startup profile-check (which means session was active mid-use)
      if (!isLoginPage && !isRegisterPage && !isInitialProfileCheck) {
        window.location.href = '/login?expired=true';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
