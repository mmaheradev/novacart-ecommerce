import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('novacart_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const saveSession = (token, userData) => {
    localStorage.setItem('novacart_token', token);
    localStorage.setItem('novacart_user', JSON.stringify(userData));
    setUser(userData);
  };

  const refreshProfile = async () => {
    const token = localStorage.getItem('novacart_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await authService.getProfile();
      setUser(data.user);
      localStorage.setItem('novacart_user', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('novacart_token');
      localStorage.removeItem('novacart_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    saveSession(data.token, data.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    return data;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    saveSession(data.token, data.user);
    toast.success('Account created successfully!');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('novacart_token');
    localStorage.removeItem('novacart_user');
    setUser(null);
    toast.success('Signed out');
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('novacart_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
