import client from './client';

export const liabilitiesApi = {
  list: (params) => client.get('/liabilities', { params }).then((r) => r.data.data),
  create: (data) => client.post('/liabilities', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/liabilities/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/liabilities/${id}`).then((r) => r.data),
};
