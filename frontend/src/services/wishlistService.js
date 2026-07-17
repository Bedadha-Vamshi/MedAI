import api from './api';

export const getWishlist = () => api.get('/wishlist');
export const addToWishlist = (medicineId) => api.post(`/wishlist/add/${medicineId}`);
export const removeFromWishlist = (medicineId) => api.delete(`/wishlist/remove/${medicineId}`);
export const moveToCart = (medicineId) => api.post(`/wishlist/move-to-cart/${medicineId}`);
