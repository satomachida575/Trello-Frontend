import api from './axios';

export const checklistApi = {
  create: (cardId, data) => api.post(`/cards/${cardId}/checklists`, data),
  update: (id, data) => api.put(`/checklists/${id}`, data),
  delete: (id) => api.delete(`/checklists/${id}`),
  addItem: (checklistId, data) => api.post(`/checklists/${checklistId}/items`, data),
  updateItem: (checklistId, itemId, data) => api.put(`/checklists/${checklistId}/items/${itemId}`, data),
  deleteItem: (checklistId, itemId) => api.delete(`/checklists/${checklistId}/items/${itemId}`),
};
