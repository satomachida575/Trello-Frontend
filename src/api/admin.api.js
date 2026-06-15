import api from './axios';
import axios from 'axios';
import { useAuthStore } from '../store/auth.store';

const qs = (params) => {
  const s = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v !== '' && v != null)).toString();
  return s ? `?${s}` : '';
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  listUsers: (params) => api.get(`/admin/users${qs(params)}`),
  setUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  setUserLock: (id, locked) => api.patch(`/admin/users/${id}/lock`, { locked }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  listWorkspaces: (params) => api.get(`/admin/workspaces${qs(params)}`),
  deleteWorkspace: (id) => api.delete(`/admin/workspaces/${id}`),
  listAudit: (params) => api.get(`/admin/audit${qs(params)}`),
  exportAuditCsv: async () => {
    const base = import.meta.env.VITE_API_URL || '/api';
    const token = useAuthStore.getState().accessToken;
    const res = await axios.get(`${base}/admin/audit/export`, {
      responseType: 'blob',
      withCredentials: true,
      headers: { Authorization: `Bearer ${token}` },
    });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit-log.csv';
    a.click();
    URL.revokeObjectURL(url);
  },
};
