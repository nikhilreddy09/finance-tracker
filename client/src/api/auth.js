import client from './client';

export const authApi = {
  register: (data) => client.post('/auth/register', data).then((r) => r.data.data),
  login: (data) => client.post('/auth/login', data).then((r) => r.data.data),
  logout: () => client.post('/auth/logout'),
  me: () => client.get('/auth/me').then((r) => r.data.data),
};
