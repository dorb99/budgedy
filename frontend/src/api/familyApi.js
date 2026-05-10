import apiClient from './client.js';

export async function getFamily() {
  const { data } = await apiClient.get('/family');
  return data;
}

export async function updateSharedCategories(categories) {
  const { data } = await apiClient.put('/family/shared-categories', {
    shared_categories: categories,
  });
  return data;
}
