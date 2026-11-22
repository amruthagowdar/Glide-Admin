import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

// Request interceptor - inject access token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401, token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        redirectToLogin();
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });
        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Show error toast for non-auth errors
    if (error.response?.status !== 401) {
      const message =
        (error.response?.data as { message?: string })?.message ||
        error.message ||
        'An error occurred';
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

function redirectToLogin() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
};

// Admin API
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),

  // Companies
  getCompanies: (params?: Record<string, unknown>) =>
    api.get('/admin/companies', { params }),
  getCompany: (id: string) => api.get(`/admin/companies/${id}`),
  createCompany: (data: Record<string, unknown>) =>
    api.post('/admin/companies', data),
  updateCompany: (id: string, data: Record<string, unknown>) =>
    api.put(`/admin/companies/${id}`, data),
  toggleCompany: (id: string, isActive: boolean) =>
    api.patch(`/admin/companies/${id}/status`, { isActive }),
  deleteCompany: (id: string) => api.delete(`/admin/companies/${id}`),

  // Drivers
  getDrivers: (params?: Record<string, unknown>) =>
    api.get('/admin/drivers', { params }),
  getDriver: (id: string) => api.get(`/admin/drivers/${id}`),
  createDriver: (data: Record<string, unknown>) =>
    api.post('/admin/drivers', data),
  updateDriver: (id: string, data: Record<string, unknown>) =>
    api.put(`/admin/drivers/${id}`, data),
  toggleDriver: (id: string, isActive: boolean) =>
    api.patch(`/admin/drivers/${id}/status`, { isActive }),

  // Vehicles
  getVehicles: (params?: Record<string, unknown>) =>
    api.get('/admin/vehicles', { params }),
  getVehicle: (id: string) => api.get(`/admin/vehicles/${id}`),
  createVehicle: (data: Record<string, unknown>) =>
    api.post('/admin/vehicles', data),
  updateVehicle: (id: string, data: Record<string, unknown>) =>
    api.put(`/admin/vehicles/${id}`, data),
  assignDriver: (id: string, driverId: string) =>
    api.patch(`/admin/vehicles/${id}/assign-driver`, { driverId }),
  toggleVehicle: (id: string, isActive: boolean) =>
    api.patch(`/admin/vehicles/${id}/status`, { isActive }),

  // Trips
  getTrips: (params?: Record<string, unknown>) =>
    api.get('/admin/trips', { params }),
  getTrip: (id: string) => api.get(`/admin/trips/${id}`),
  createTrip: (data: Record<string, unknown>) =>
    api.post('/admin/trips', data),
  updateTrip: (id: string, data: Record<string, unknown>) =>
    api.patch(`/admin/trips/${id}`, data),
  getTripStatusHistory: (id: string) =>
    api.get(`/admin/trips/${id}/status-history`),

  // Payments
  getPayments: (params?: Record<string, unknown>) =>
    api.get('/admin/payments', { params }),
  getPayment: (id: string) => api.get(`/admin/payments/${id}`),

  // Wallets
  getWallets: (params?: Record<string, unknown>) =>
    api.get('/admin/wallets', { params }),
  getWallet: (id: string) => api.get(`/admin/wallets/${id}`),
  getWalletTransactions: (id: string, params?: Record<string, unknown>) =>
    api.get(`/admin/wallets/${id}/transactions`, { params }),
  adjustWallet: (id: string, data: Record<string, unknown>) =>
    api.post(`/admin/wallets/${id}/adjust`, data),

  // Commissions
  getCommissions: (params?: Record<string, unknown>) =>
    api.get('/admin/commissions', { params }),
  getCurrentRate: () => api.get('/admin/commissions/rate'),
  updateRate: (data: Record<string, unknown>) =>
    api.patch('/admin/commissions/rate', data),
  getRateHistory: () => api.get('/admin/commissions/rate-history'),

  // Driver Payables
  getPayables: (params?: Record<string, unknown>) =>
    api.get('/admin/payables', { params }),
  triggerPayout: (id: string) =>
    api.post(`/admin/payables/${id}/trigger-payout`),

  // Payouts
  getPayouts: (params?: Record<string, unknown>) =>
    api.get('/admin/payouts', { params }),
  retryPayout: (id: string) => api.post(`/admin/payouts/${id}/retry`),

  // Reports
  getTripReport: (params?: Record<string, unknown>) =>
    api.get('/admin/reports/trips', { params }),
  getFinancialReport: (params?: Record<string, unknown>) =>
    api.get('/admin/reports/financial', { params }),
  getVendorReport: (params?: Record<string, unknown>) =>
    api.get('/admin/reports/vendors', { params }),
  getDriverReport: (params?: Record<string, unknown>) =>
    api.get('/admin/reports/drivers', { params }),

  // Notifications
  getNotifications: (params?: Record<string, unknown>) =>
    api.get('/admin/notifications', { params }),
  markNotificationRead: (id: string) =>
    api.patch(`/admin/notifications/${id}/read`),
  markAllRead: () => api.patch('/admin/notifications/read-all'),

  // Audit Logs
  getAuditLogs: (params?: Record<string, unknown>) =>
    api.get('/admin/audit-logs', { params }),
  getAuditLog: (id: string) => api.get(`/admin/audit-logs/${id}`),

  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSetting: (key: string, data: Record<string, unknown>) =>
    api.patch(`/admin/settings/${key}`, data),

  // Customers
  getCustomers: (params?: Record<string, unknown>) =>
    api.get('/admin/customers', { params }),
  getCustomer: (id: string) => api.get(`/admin/customers/${id}`),
  updateCustomerStatus: (id: string, isActive: boolean) =>
    api.patch(`/admin/customers/${id}/status`, { isActive }),
  getCustomerMetrics: () => api.get('/admin/customers/metrics/summary'),

  // Refunds
  getRefunds: (params?: Record<string, unknown>) =>
    api.get('/admin/refunds', { params }),
  processRefund: (id: string) => api.post(`/admin/refunds/${id}/process`),
};

export default api;
