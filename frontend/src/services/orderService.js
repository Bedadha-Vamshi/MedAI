import api from './api';

export const checkout = (data) => api.post('/orders/checkout', data);
export const getUserOrders = () => api.get('/orders');
export const getOrderById = (orderId) => api.get(`/orders/${orderId}`);
export const cancelOrder = (orderId) => api.put(`/orders/${orderId}/cancel`);
export const getOrderInvoice = (orderId) => api.get(`/orders/${orderId}/invoice`);
export const getOrderTracking = (orderId) => api.get(`/orders/${orderId}/tracking`);

