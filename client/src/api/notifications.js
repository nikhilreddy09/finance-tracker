import client from './client';

export const notificationsApi = {
  list: (params) => client.get('/notifications', { params }).then((r) => r.data),
  markRead: (id) => client.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => client.patch('/notifications/mark-all-read').then((r) => r.data),
  delete: (id) => client.delete(`/notifications/${id}`).then((r) => r.data),
};
