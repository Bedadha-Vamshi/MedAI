import api from './api';

export const uploadPrescription = (file, orderId = null) => {
  const formData = new FormData();
  formData.append('file', file);
  if (orderId) formData.append('orderId', orderId);
  return api.post('/prescriptions/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getUserPrescriptions = () => api.get('/prescriptions');
export const getPrescriptionById = (id) => api.get(`/prescriptions/${id}`);
export const deletePrescription = (id) => api.delete(`/prescriptions/${id}`);

// Admin APIs
export const getAllPrescriptions = () => api.get('/prescriptions/all');
export const approvePrescription = (id, remarks) => api.post(`/prescriptions/${id}/approve`, { remarks });
export const rejectPrescription = (id, remarks) => api.post(`/prescriptions/${id}/reject`, { remarks });
