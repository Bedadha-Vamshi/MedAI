import api from './api';

export const getRecommendations = (medicineId = null) => {
  const params = medicineId ? { medicineId } : {};
  return api.get('/recommendations', { params });
};
