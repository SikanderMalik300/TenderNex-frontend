'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface AdminUser {
  id: string;
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
  is_active: boolean;
}

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  refreshAdminData: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdminData = async (authToken: string): Promise<AdminUser | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/user_data`, {
        headers: {
          'Token': authToken,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const adminData = data.data?.user || data.data;
        
        if (adminData) {
          return {
            id: adminData._id || adminData.id,
            _id: adminData._id || adminData.id,
            email: adminData.email,
            name: adminData.name,
            role: adminData.role,
            is_active: adminData.is_active,
          };
        }
      }
      return null;
    } catch (error) {
      console.error('Error fetching admin data:', error);
      return null;
    }
  };

  const refreshAdminData = async () => {
    if (!token) return;
    
    const adminData = await fetchAdminData(token);
    if (adminData) {
      setAdmin(adminData);
      localStorage.setItem('admin', JSON.stringify(adminData));
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('adminToken');
      const storedAdmin = localStorage.getItem('admin');

      if (storedToken) {
        setToken(storedToken);
        
        const adminData = await fetchAdminData(storedToken);
        if (adminData) {
          setAdmin(adminData);
          localStorage.setItem('admin', JSON.stringify(adminData));
        } else if (storedAdmin) {
          try {
            setAdmin(JSON.parse(storedAdmin));
          } catch (e) {
            console.error('Error parsing stored admin:', e);
          }
        }
      }
      
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    const authToken = data.data.token;
    
    setToken(authToken);
    localStorage.setItem('adminToken', authToken);
    
    const adminData = await fetchAdminData(authToken);
    
    if (adminData) {
      setAdmin(adminData);
      localStorage.setItem('admin', JSON.stringify(adminData));
    } else {
      const fallbackAdmin: AdminUser = {
        id: data.data.admin.id,
        _id: data.data.admin.id,
        email: data.data.admin.email,
        name: data.data.admin.name || data.data.admin.email,
        role: data.data.admin.role,
        is_active: true,
      };
      setAdmin(fallbackAdmin);
      localStorage.setItem('admin', JSON.stringify(fallbackAdmin));
    }
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/admin/auth/logout`, {
          method: 'POST',
          headers: { 'Token': token },
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }

    setToken(null);
    setAdmin(null);
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
  };

  return (
    <AdminAuthContext.Provider value={{ 
      admin, 
      token, 
      login, 
      logout, 
      isLoading,
      refreshAdminData 
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}