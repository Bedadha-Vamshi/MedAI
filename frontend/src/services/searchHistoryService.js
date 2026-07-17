import api from './api';

export const getSearchHistory = () => {
  return api.get('/search-history');
};

export const saveSearchKeyword = (keyword) => {
  return api.post('/search-history', { keyword });
};

export const deleteSearchEntry = (id) => {
  return api.delete(`/search-history/${id}`);
};

export const clearSearchHistory = () => {
  return api.delete('/search-history');
};
