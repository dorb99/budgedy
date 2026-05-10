import apiClient from './client.js';

export async function extractExpense(text) {
  const { data } = await apiClient.post('/ai/expenses/extract', { text });
  return data;
}
