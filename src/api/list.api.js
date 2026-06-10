import api from './axios';

export const listApi = {
  getAll: (boardId) => api.get('/lists', { params: { boardId } }),
  create: (data) => api.post('/lists', data),
  update: (id, data) => api.put(`/lists/${id}`, data),
  archive: (id) => api.put(`/lists/${id}/archive`),
  delete: (id) => api.delete(`/lists/${id}`),
  reorder: (data) => api.put('/lists/reorder', data),
};
