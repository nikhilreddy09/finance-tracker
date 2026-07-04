import client from './client';

export const reportsApi = {
  get: (params) => client.get('/reports', { params }).then((r) => r.data.data),
  exportCsv: (params) => {
    const query = new URLSearchParams({ ...params, format: 'csv' }).toString();
    window.open(`/api/v1/reports/export?${query}`, '_blank');
  },
};
