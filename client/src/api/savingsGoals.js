import client from './client';

export const savingsGoalsApi = {
  list: () => client.get('/savings-goals').then((r) => r.data.data),
  get: (id) => client.get(`/savings-goals/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/savings-goals', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/savings-goals/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/savings-goals/${id}`).then((r) => r.data),
  deposit: (id, amount) => client.patch(`/savings-goals/${id}/deposit`, { amount }).then((r) => r.data.data),
};
