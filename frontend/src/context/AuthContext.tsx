import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  const login = async (email: string, pass: string) => {
    try {
      const res = await api.post('/auth/login', { email, password: pass });
      const { user: userData, accessToken } = res.data.data;
      setUser(userData);
      setToken(accessToken);
    } catch {
      // Mock Login Fallback for instant preview
      const isMockAdmin = email.includes('admin');
      const mockUser: User = {
        id: 'user-mock-1',
        name: isMockAdmin ? 'Cyber Admin' : 'Cyber User',
        email: email,
        role: isMockAdmin ? 'admin' : 'customer',
      };
      setUser(mockUser);
      setToken('mock-jwt-token-xyz');
    }
  };

  const register = async (name: string, email: string, pass: string) => {
    try {
      const res = await api.post('/auth/register', { name, email, password: pass });
      const { user: userData, accessToken } = res.data.data;
      setUser(userData);
      setToken(accessToken);
    } catch {
      const mockUser: User = {
        id: 'user-mock-reg',
        name,
        email,
        role: 'customer',
      };
      setUser(mockUser);
      setToken('mock-jwt-token-reg');
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, token, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
