import client from './client';

export const analyticsApi = {
  incomeExpense: (months) => client.get('/analytics/income-expense', { params: { months } }).then((r) => r.data.data),
  cashFlow: (months) => client.get('/analytics/cashflow', { params: { months } }).then((r) => r.data.data),
  spending: (months) => client.get('/analytics/spending', { params: { months } }).then((r) => r.data.data),
  netWorth: () => client.get('/analytics/net-worth').then((r) => r.data.data),
  budgetUsage: () => client.get('/analytics/budget-usage').then((r) => r.data.data),
};
