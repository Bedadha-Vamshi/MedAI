import api from './api';

// ─── Dashboard ──────────────────────────────────────────────────────────────
export const getDashboardStats = () => api.get('/admin/dashboard');

// ─── Inventory ──────────────────────────────────────────────────────────────
export const getInventory = () => api.get('/admin/inventory');

export const adjustStock = (payload) => api.put('/admin/inventory/adjust', payload);

export const bulkUpdateInventory = (updates) =>
  api.post('/admin/inventory/bulk-update', updates);

// ─── Audit Logs ─────────────────────────────────────────────────────────────
export const getAuditLogs = (params = {}) =>
  api.get('/admin/audit', { params });

// ─── Notifications ───────────────────────────────────────────────────────────
export const getNotifications = () => api.get('/notifications');

export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);

export const deleteNotification = (id) => api.delete(`/notifications/${id}`);
