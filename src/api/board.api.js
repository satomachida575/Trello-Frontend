import api from './axios';

export const boardApi = {
  getAll: (workspaceId) => api.get('/boards', { params: { workspaceId } }),
  getOne: (id) => api.get(`/boards/${id}`),
  create: (data) => api.post('/boards', data),
  update: (id, data) => api.put(`/boards/${id}`, data),
  delete: (id) => api.delete(`/boards/${id}`),
  archive: (id) => api.put(`/boards/${id}/archive`),
  toggleFavorite: (id) => api.put(`/boards/${id}/favorite`),
  addMember: (id, data) => api.post(`/boards/${id}/members`, data),
  removeMember: (id, userId) => api.delete(`/boards/${id}/members/${userId}`),
};
