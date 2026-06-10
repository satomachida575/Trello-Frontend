import api from './axios';

export const cardApi = {
  getOne: (id) => api.get(`/cards/${id}`),
  create: (data) => api.post('/cards', data),
  update: (id, data) => api.put(`/cards/${id}`, data),
  move: (id, data) => api.put(`/cards/${id}/move`, data),
  archive: (id) => api.put(`/cards/${id}/archive`),
  delete: (id) => api.delete(`/cards/${id}`),
  assign: (id, userId) => api.post(`/cards/${id}/members`, { userId }),
  unassign: (id, userId) => api.delete(`/cards/${id}/members/${userId}`),
};
