import client from './client';

export const transactionsApi = {
  list: (params) => client.get('/transactions', { params }).then((r) => r.data),
  get: (id) => client.get(`/transactions/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/transactions', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/transactions/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/transactions/${id}`).then((r) => r.data),
  duplicate: (id) => client.post(`/transactions/${id}/duplicate`).then((r) => r.data.data),
  bulk: (data) => client.patch('/transactions/bulk', data).then((r) => r.data),
};
