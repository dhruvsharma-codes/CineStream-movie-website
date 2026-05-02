import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAccessToken } from '../services/api.js';

const AuthContext = createContext(null);

const storedUserKey = 'cinestream:user';
const storedTokenKey = 'cinestream:access-token';

const demoUser = {
  id: 'demo-user',
  name: 'Demo Viewer',
  email: 'viewer@cinestream.dev',
  role: 'admin',
  avatarUrl: '',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(storedUserKey);
    return stored ? JSON.parse(stored) : null;
  });
  const [accessToken, setToken] = useState(() => localStorage.getItem(storedTokenKey));
  const [bootstrapping, setBootstrapping] = useState(true);

  const persistSession = useCallback((nextUser, token) => {
    setUser(nextUser);
    setToken(token);
    setAccessToken(token);
    localStorage.setItem(storedUserKey, JSON.stringify(nextUser));
    localStorage.setItem(storedTokenKey, token);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem(storedTokenKey);

      if (!storedToken) {
        setBootstrapping(false);
        return;
      }

      setAccessToken(storedToken);

      if (storedToken === 'demo-token') {
        setUser(demoUser);
        localStorage.setItem(storedUserKey, JSON.stringify(demoUser));
        setBootstrapping(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        localStorage.setItem(storedUserKey, JSON.stringify(data.user));
      } catch {
        setAccessToken(null);
        setToken(null);
        setUser(null);
        localStorage.removeItem(storedUserKey);
        localStorage.removeItem(storedTokenKey);
      } finally {
        setBootstrapping(false);
      }
    };

    bootstrap();
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      persistSession(data.user, data.accessToken);
      return data.user;
    } catch (error) {
      if (email === 'demo@cinestream.dev' && password === 'Password123!') {
        persistSession(demoUser, 'demo-token');
        return demoUser;
      }
      throw error;
    }
  }, [persistSession]);

  const register = useCallback(async ({ name, email, password }) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    persistSession(data.user, data.accessToken);
    return data.user;
  }, [persistSession]);

  const logout = useCallback(async () => {
    try {
      if (accessToken && accessToken !== 'demo-token') {
        await api.post('/auth/logout');
      }
    } finally {
      setUser(null);
      setToken(null);
      setAccessToken(null);
      localStorage.removeItem(storedUserKey);
      localStorage.removeItem(storedTokenKey);
    }
  }, [accessToken]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      bootstrapping,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, accessToken, bootstrapping, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
