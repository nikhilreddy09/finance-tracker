import client from './client';

export const investmentsApi = {
  list: (params) => client.get('/investments', { params }).then((r) => r.data.data),
  get: (id) => client.get(`/investments/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/investments', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/investments/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/investments/${id}`).then((r) => r.data),
};
