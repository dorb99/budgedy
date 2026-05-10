import apiClient from './client.js';

export async function listPeople() {
  const { data } = await apiClient.get('/people');
  return data;
}

export async function createPerson(name) {
  const { data } = await apiClient.post('/people', { name });
  return data;
}

export async function updatePerson(personId, payload) {
  const { data } = await apiClient.put(`/people/${personId}`, payload);
  return data;
}

export async function deletePerson(personId) {
  await apiClient.delete(`/people/${personId}`);
}

export async function updatePersonalCategories(personId, categories) {
  const { data } = await apiClient.put(`/people/${personId}/personal-categories`, {
    personal_categories: categories,
  });
  return data;
}
