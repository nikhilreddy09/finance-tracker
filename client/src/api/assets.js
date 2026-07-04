import client from './client';

export const assetsApi = {
  list: (params) => client.get('/assets', { params }).then((r) => r.data.data),
  create: (data) => client.post('/assets', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/assets/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/assets/${id}`).then((r) => r.data),
};
