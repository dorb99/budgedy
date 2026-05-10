import apiClient from './client.js';

export async function listExpenses(params = {}) {
  const { data } = await apiClient.get('/expenses', { params });
  return data;
}

export async function listRecentExpenses(limit = 5) {
  const { data } = await apiClient.get('/expenses/recent', { params: { limit } });
  return data;
}

export async function createExpense(payload) {
  const { data } = await apiClient.post('/expenses', payload);
  return data;
}

export async function updateExpense(expenseId, payload) {
  const { data } = await apiClient.put(`/expenses/${expenseId}`, payload);
  return data;
}

export async function deleteExpense(expenseId) {
  await apiClient.delete(`/expenses/${expenseId}`);
}
