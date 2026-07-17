import api from './api';

export const getAddresses = () => {
  return api.get('/addresses');
};

export const addAddress = (addressData) => {
  return api.post('/addresses', addressData);
};

export const updateAddress = (id, addressData) => {
  return api.put(`/addresses/${id}`, addressData);
};

export const deleteAddress = (id) => {
  return api.delete(`/addresses/${id}`);
};

export const setDefaultAddress = (id) => {
  return api.patch(`/addresses/${id}/default`);
};
