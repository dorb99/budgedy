import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearSession,
  getStoredFamily,
  getStoredPerson,
  getToken,
  setStoredFamily,
  setStoredPerson,
  setToken,
} from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [family, setFamilyState] = useState(() => getStoredFamily());
  const [person, setPersonState] = useState(() => getStoredPerson());

  useEffect(() => {
    const onStorage = () => {
      setTokenState(getToken());
      setFamilyState(getStoredFamily());
      setPersonState(getStoredPerson());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setSession = useCallback(({ token: nextToken, family: nextFamily, person: nextPerson }) => {
    if (nextToken !== undefined) {
      setToken(nextToken);
      setTokenState(nextToken);
    }
    if (nextFamily !== undefined) {
      setStoredFamily(nextFamily);
      setFamilyState(nextFamily);
    }
    if (nextPerson !== undefined) {
      setStoredPerson(nextPerson);
      setPersonState(nextPerson);
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setTokenState(null);
    setFamilyState(null);
    setPersonState(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      family,
      person,
      isAuthenticated: Boolean(token && family && person),
      setSession,
      logout,
    }),
    [token, family, person, setSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
