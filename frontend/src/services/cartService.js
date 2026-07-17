import api from './api';

export const getCart = () => api.get('/cart');
export const addToCart = (medicineId, quantity = 1) => api.post(`/cart/add/${medicineId}`, null, { params: { quantity } });
export const updateCartQuantity = (medicineId, quantity) => api.put(`/cart/update/${medicineId}`, null, { params: { quantity } });
export const removeFromCart = (medicineId) => api.delete(`/cart/remove/${medicineId}`);
export const clearCart = () => api.delete('/cart/clear');
