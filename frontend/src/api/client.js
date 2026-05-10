import axios from 'axios';

const STORAGE_KEYS = {
  token: 'budgedy.token',
  family: 'budgedy.family',
  person: 'budgedy.person',
  adminToken: 'budgedy.adminToken',
};

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.token, token);
  } else {
    localStorage.removeItem(STORAGE_KEYS.token);
  }
}

export function getAdminToken() {
  return localStorage.getItem(STORAGE_KEYS.adminToken);
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.adminToken, token);
  } else {
    localStorage.removeItem(STORAGE_KEYS.adminToken);
  }
}

export function getStoredFamily() {
  const raw = localStorage.getItem(STORAGE_KEYS.family);
  return raw ? JSON.parse(raw) : null;
}

export function setStoredFamily(family) {
  if (family) {
    localStorage.setItem(STORAGE_KEYS.family, JSON.stringify(family));
  } else {
    localStorage.removeItem(STORAGE_KEYS.family);
  }
}

export function getStoredPerson() {
  const raw = localStorage.getItem(STORAGE_KEYS.person);
  return raw ? JSON.parse(raw) : null;
}

export function setStoredPerson(person) {
  if (person) {
    localStorage.setItem(STORAGE_KEYS.person, JSON.stringify(person));
  } else {
    localStorage.removeItem(STORAGE_KEYS.person);
  }
}

export function clearSession() {
  setToken(null);
  setStoredFamily(null);
  setStoredPerson(null);
}

const apiClient = axios.create({
  baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {
  const isAdminRoute = (config.url || '').startsWith('/admin') && config.url !== '/admin/verify-passkey';
  const token = isAdminRoute ? getAdminToken() : getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function bearerFromAuthHeader(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const m = authHeader.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : null;
}

apiClient.interceptors.response.use(
  (response) => {
    const refresh =
      response.headers['x-refresh-token'] ?? response.headers['X-Refresh-Token'];
    if (!refresh) return response;
    const sent =
      response.config?.headers?.Authorization ?? response.config?.headers?.authorization;
    const sentToken = bearerFromAuthHeader(sent);
    const current = getToken();
    if (sentToken && current && sentToken !== current) {
      return response;
    }
    setToken(refresh);
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const isAdmin = (error.config?.url || '').startsWith('/admin');
      if (isAdmin) {
        setAdminToken(null);
      } else {
        clearSession();
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
