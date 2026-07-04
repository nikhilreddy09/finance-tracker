import client from './client';

export const calendarApi = {
  events: (start, end) =>
    client.get('/calendar', { params: { start, end } }).then((r) => r.data.data),
};
