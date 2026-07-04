import client from './client';

export const recurringApi = {
  list: () => client.get('/recurring').then((r) => r.data.data),
  get: (id) => client.get(`/recurring/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/recurring', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/recurring/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/recurring/${id}`).then((r) => r.data),
  toggle: (id) => client.patch(`/recurring/${id}/toggle`).then((r) => r.data.data),
};
