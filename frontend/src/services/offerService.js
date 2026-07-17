import api from './api';

export const getActiveOffers = () => {
  return api.get('/offers/active');
};

export const getAllOffers = () => {
  return api.get('/offers');
};

export const getOfferById = (id) => {
  return api.get(`/offers/${id}`);
};

export const createOffer = (offerData) => {
  return api.post('/offers', offerData);
};

export const updateOffer = (id, offerData) => {
  return api.put(`/offers/${id}`, offerData);
};

export const deleteOffer = (id) => {
  return api.delete(`/offers/${id}`);
};
