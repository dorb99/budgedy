import apiClient, { setAdminToken } from './client.js';

export async function verifyAdminPasskey(passkey) {
  const { data } = await apiClient.post('/admin/verify-passkey', { passkey });
  if (data?.token) {
    setAdminToken(data.token);
  }
  return data;
}

export async function listAdminFamilies() {
  const { data } = await apiClient.get('/admin/families');
  return data;
}

export async function createAdminFamily(payload) {
  const { data } = await apiClient.post('/admin/families', payload);
  return data;
}

export async function deleteAdminFamily(familyId) {
  await apiClient.delete(`/admin/families/${familyId}`);
}
