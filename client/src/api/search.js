import client from './client';

export const searchApi = {
  global: (q) => client.get('/search', { params: { q } }).then((r) => r.data.data),
};
