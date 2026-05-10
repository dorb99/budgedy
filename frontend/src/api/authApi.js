import apiClient from './client.js';

export async function loginFamily(familyName, password) {
  const { data } = await apiClient.post('/auth/login', {
    family_name: familyName,
    password,
  });
  return data;
}

export async function selectPerson(familyId, personId) {
  const { data } = await apiClient.post('/auth/select-person', {
    family_id: familyId,
    person_id: personId,
  });
  return data;
}

export async function switchPerson(personId) {
  const { data } = await apiClient.post('/auth/switch-person', { person_id: personId });
  return data;
}

export async function getMe() {
  const { data } = await apiClient.get('/auth/me');
  return data;
}
