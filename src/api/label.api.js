import api from './axios';

export const labelApi = {
  getAll: (boardId) => api.get(`/labels/boards/${boardId}/labels`),
  create: (boardId, data) => api.post(`/labels/boards/${boardId}/labels`, data),
  update: (id, data) => api.put(`/labels/${id}`, data),
  delete: (id) => api.delete(`/labels/${id}`),
  assign: (cardId, labelId) => api.post(`/labels/cards/${cardId}/labels/${labelId}`),
  remove: (cardId, labelId) => api.delete(`/labels/cards/${cardId}/labels/${labelId}`),
};
