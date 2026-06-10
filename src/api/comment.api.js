import api from './axios';

export const commentApi = {
  getAll: (cardId) => api.get(`/cards/${cardId}/comments`),
  create: (cardId, content) => api.post(`/cards/${cardId}/comments`, { content }),
  update: (id, content) => api.put(`/comments/${id}`, { content }),
  delete: (id) => api.delete(`/comments/${id}`),
};
