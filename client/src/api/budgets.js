import client from './client';

export const budgetsApi = {
  list: () => client.get('/budgets').then((r) => r.data.data),
  get: (id) => client.get(`/budgets/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/budgets', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/budgets/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/budgets/${id}`).then((r) => r.data),
};
