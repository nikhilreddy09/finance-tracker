import client from './client';

export const billsApi = {
  list: (params) => client.get('/bills', { params }).then((r) => r.data.data),
  get: (id) => client.get(`/bills/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/bills', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/bills/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/bills/${id}`).then((r) => r.data),
  markPaid: (id) => client.patch(`/bills/${id}/mark-paid`).then((r) => r.data.data),
};
