import client from './client';

export const profileApi = {
  get: () => client.get('/profile').then((r) => r.data.data),
  update: (data) => client.patch('/profile', data).then((r) => r.data.data),
};
