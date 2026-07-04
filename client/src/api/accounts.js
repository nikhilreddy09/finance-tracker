import client from './client';

export const accountsApi = {
  list: (params) => client.get('/accounts', { params }).then((r) => r.data.data),
  get: (id) => client.get(`/accounts/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/accounts', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/accounts/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/accounts/${id}`).then((r) => r.data),
  transfer: (data) => client.post('/accounts/transfer', data).then((r) => r.data.data),
};
