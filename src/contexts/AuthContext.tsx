'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface User {
  id: string;
  email: string;
  contact: string;
  company: string;
  reg_no?: string;
  phone?: string;
  industry?: string;
  hq_state?: string;
  revenue?: number;
  staff?: number;
  branches?: number;
  notified_sources?: string[];
  subscribed?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (signupData: Record<string, string | number>) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  updateUserNotifiedSources: (sources: string[]) => void;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch complete user data from backend
const fetchUserData = async (authToken: string): Promise<User | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/user_data`, {
      method: 'GET',
      headers: {
        'Token': authToken,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      const userData = data.data?.user || data.data;
      
      if (userData) {
        return {
          id: userData._id || userData.id,
          email: userData.email,
          contact: userData.contact_person || userData.contact,
          company: userData.company_name || userData.company,
          reg_no: userData.company_registration_number || userData.reg_no,
          phone: userData.contact_number || userData.phone,
          industry: userData.industry_segment || userData.industry,
          hq_state: userData.hq_state,
          revenue: userData.annual_revenue || userData.revenue,
          staff: userData.staff_count || userData.staff,
          branches: userData.branches_count || userData.branches,
          notified_sources: userData.notified_sources || [],
          subscribed: userData.subscribed || false, // ADD THIS LINE
        };
      }
    }
    return null;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
};

  // Refresh user data (can be called when needed)
  const refreshUserData = async () => {
    if (!token) return;
    
    const userData = await fetchUserData(token);
    if (userData) {
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken) {
        setToken(storedToken);
        
        // Try to fetch fresh user data from backend
        const userData = await fetchUserData(storedToken);
        if (userData) {
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        } else if (storedUser) {
          // Fallback to stored user if fetch fails
          try {
            setUser(JSON.parse(storedUser));
          } catch (e) {
            console.error('Error parsing stored user:', e);
          }
        }
      }
      
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    const authToken = data.data.token;
    
    // First set token for immediate access
    setToken(authToken);
    localStorage.setItem('token', authToken);
    
    // Then fetch complete user data
    const userData = await fetchUserData(authToken);
    
    if (userData) {
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } else {
      // Fallback: use data from login response
      const fallbackUser: User = {
        id: data.data.user.id,
        email: data.data.user.email,
        contact: data.data.user.contact,
        company: data.data.user.company,
        reg_no: data.data.user.reg_no,
        phone: data.data.user.phone,
        industry: data.data.user.industry,
        hq_state: data.data.user.hq_state,
        revenue: data.data.user.revenue,
        staff: data.data.user.staff,
        branches: data.data.user.branches,
        notified_sources: [],
      };
      setUser(fallbackUser);
      localStorage.setItem('user', JSON.stringify(fallbackUser));
    }
  };

  const signup = async (signupData: Record<string, string | number>) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signupData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    await login(signupData.email as string, signupData.password as string);
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: { 'Token': token },
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }

    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUserNotifiedSources = (sources: string[]) => {
    if (user) {
      const updatedUser = { ...user, notified_sources: sources };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      signup, 
      logout, 
      isLoading, 
      updateUserNotifiedSources,
      refreshUserData 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}