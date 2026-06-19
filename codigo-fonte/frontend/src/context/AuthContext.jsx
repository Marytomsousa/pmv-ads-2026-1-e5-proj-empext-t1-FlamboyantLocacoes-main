import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { login as apiLogin, logout as apiLogout, getMe, register as apiRegister } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, senha) => {
    const data = await apiLogin(email, senha);
    let currentUser = data.user;
    try {
      currentUser = await getMe();
    } catch {
      /* fallback to login response */
    }
    setUser(currentUser);
    return currentUser;
  }, []);

  const register = useCallback(async (payload) => {
    return apiRegister(payload);
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    window.location.href = '/';
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser((current) => (nextUser ? { ...(current || {}), ...nextUser } : current));
  }, []);

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.perfil === 'admin';
  const isCustomer = user?.perfil === 'cliente';

  function redirectByRole(navigate) {
    if (!user) return navigate('/login');
    if (user.perfil === 'admin') return navigate('/admin/painel');
    return navigate('/dashboard');
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated,
      isAdmin,
      isCustomer,
      login,
      register,
      logout,
      updateUser,
      redirectByRole,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
