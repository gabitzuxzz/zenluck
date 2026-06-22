import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from './api';

interface AdminContextType {
  token: string | null;
  loading: boolean;
  login: (token: string) => Promise<boolean>;
  logout: () => void;
  isAuth: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.get('/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      }).then(() => {
        setIsAuth(true);
      }).catch(() => {
        setToken(null);
        setIsAuth(false);
        localStorage.removeItem('admin_token');
      }).finally(() => setLoading(false));
    } else {
      setIsAuth(false);
      setLoading(false);
    }
  }, [token]);

  const login = async (t: string): Promise<boolean> => {
    try {
      await api.get('/admin/stats', {
        headers: { Authorization: `Bearer ${t}` },
      });
      localStorage.setItem('admin_token', t);
      setToken(t);
      setIsAuth(true);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
    setIsAuth(false);
  };

  return (
    <AdminContext.Provider value={{ token, loading, login, logout, isAuth }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
