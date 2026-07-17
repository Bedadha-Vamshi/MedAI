import api from './api';

// ─── Category APIs ────────────────────────────────────────────

export const getActiveCategories = () => api.get('/categories/active');
export const getAllCategories = () => api.get('/categories');
export const getCategoryById = (id) => api.get(`/categories/${id}`);
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// ─── Medicine APIs ────────────────────────────────────────────

export const getAllMedicines = (params = {}) => api.get('/medicines', { params });
export const getMedicineById = (id) => api.get(`/medicines/${id}`);
export const getFeaturedMedicines = () => api.get('/medicines/featured');
export const getRelatedMedicines = (id, categoryId) =>
  api.get(`/medicines/${id}/related`, { params: { categoryId } });

export const searchMedicines = (params = {}) => api.get('/medicines/search', { params });

export const createMedicine = (data) => api.post('/medicines', data);
export const updateMedicine = (id, data) => api.put(`/medicines/${id}`, data);
export const deleteMedicine = (id) => api.delete(`/medicines/${id}`);

// Upload image — returns { imageUrl, message }
export const uploadMedicineImage = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/medicines/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
