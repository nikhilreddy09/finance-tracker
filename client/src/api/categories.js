import client from './client';

export const categoriesApi = {
  list: (params) => client.get('/categories', { params }).then((r) => r.data.data),
  get: (id) => client.get(`/categories/${id}`).then((r) => r.data.data),
  create: (data) => client.post('/categories', data).then((r) => r.data.data),
  update: (id, data) => client.put(`/categories/${id}`, data).then((r) => r.data.data),
  delete: (id) => client.delete(`/categories/${id}`).then((r) => r.data),
};
