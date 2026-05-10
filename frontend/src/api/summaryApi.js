import apiClient from './client.js';

export async function getDashboardSummary() {
  const { data } = await apiClient.get('/summary/dashboard');
  return data;
}

export async function getAnalysisSummary(filters = {}) {
  const { data } = await apiClient.get('/summary/analysis', { params: filters });
  return data;
}
