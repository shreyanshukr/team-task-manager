import api from './axios';

export const tasksAPI = {
  getByProject: (projectId)    => api.get(`/tasks/project/${projectId}`).then(r => r.data),
  create:       (projectId, d) => api.post(`/tasks/project/${projectId}`, d).then(r => r.data),
  getOne:       (id)           => api.get(`/tasks/${id}`).then(r => r.data),
  update:       (id, data)     => api.put(`/tasks/${id}`, data).then(r => r.data),
  delete:       (id)           => api.delete(`/tasks/${id}`).then(r => r.data),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats').then(r => r.data),
};
