import api from './api';

export const getRecentlyViewed = () => {
  return api.get('/recently-viewed');
};

export const trackMedicineView = (medicineId) => {
  return api.post(`/recently-viewed/${medicineId}`);
};
