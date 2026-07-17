import api from './api';

export const getReviewsByMedicine = (medicineId, page = 0, size = 10) => {
  return api.get(`/reviews/medicine/${medicineId}`, { params: { page, size } });
};

export const getMedicineRatingSummary = (medicineId) => {
  return api.get(`/reviews/medicine/${medicineId}/summary`);
};

export const getMyReviewStatus = (medicineId) => {
  return api.get(`/reviews/medicine/${medicineId}/my-review`);
};

export const createReview = (medicineId, reviewData) => {
  return api.post(`/reviews/medicine/${medicineId}`, reviewData);
};

export const updateReview = (reviewId, reviewData) => {
  return api.put(`/reviews/${reviewId}`, reviewData);
};

export const deleteReview = (reviewId) => {
  return api.delete(`/reviews/${reviewId}`);
};
