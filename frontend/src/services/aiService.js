import api from './api';

export const sendChatMessage = (message, conversationId = null) => {
  return api.post('/ai/chat', { message, conversationId });
};

export const getChatHistory = () => {
  return api.get('/ai/history');
};

export const getConversationById = (id) => {
  return api.get(`/ai/history/${id}`);
};

export const renameConversation = (id, title) => {
  return api.put(`/ai/history/${id}/title`, { title });
};

export const pinConversation = (id, pinned) => {
  return api.post(`/ai/history/${id}/pin`, { pinned });
};

export const deleteConversation = (id) => {
  return api.delete(`/ai/history/${id}`);
};

export const clearAllHistory = () => {
  return api.delete('/ai/history');
};

export const submitMessageFeedback = (messageId, rating, feedback = '') => {
  return api.post(`/ai/chat/${messageId}/feedback`, { rating, feedback });
};

export const getAISettings = () => {
  return api.get('/ai/settings');
};

export const updateAISettings = (settingsData) => {
  return api.put('/ai/settings', settingsData);
};
