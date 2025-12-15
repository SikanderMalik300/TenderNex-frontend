'use client';

import { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Admin {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
  is_active: boolean;
  created_at: string;
}

export interface AdminsPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

interface UseAdminsReturn {
  admins: Admin[];
  pagination: AdminsPagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createAdmin: (adminData: Partial<Admin> & { password: string }) => Promise<void>;
  updateAdmin: (adminId: string, adminData: Partial<Admin>) => Promise<void>;
  updateAdminStatus: (adminId: string, isActive: boolean) => Promise<void>;
}

export function useAdmins(
  page: number = 1,
  perPage: number = 10,
  role?: 'admin' | 'super_admin'
): UseAdminsReturn {
  const { token, logout } = useAdminAuth();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [pagination, setPagination] = useState<AdminsPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchAdmins = async () => {
      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: page.toString(),
          per_page: perPage.toString(),
        });

        if (role) {
          params.append('role', role);
        }

        const response = await fetch(
          `${API_BASE_URL}/admin/view_all?${params.toString()}`,
          {
            headers: {
              'Token': token,
              'Content-Type': 'application/json',
            },
            signal: abortControllerRef.current.signal,
          }
        );

        if (response.status === 401) {
          await logout();
          window.location.href = '/admin/login';
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch admins');
        }

        const data = await response.json();
        setAdmins(data.data[0].items);
        setPagination(data.data[0].pagination);
      } catch (error: unknown) {
        if (error instanceof Error) {
          if (error.name === 'AbortError') {
            return;
          }
          setError(error.message);
        } else {
          setError('Something went wrong');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAdmins();

    // Cleanup
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [token, page, perPage, role, logout, refetchTrigger]);

  const createAdmin = async (adminData: Partial<Admin> & { password: string }) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/create`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create admin');
      }

      // Trigger refetch
      setRefetchTrigger(prev => prev + 1);
    } catch (error) {
      throw error;
    }
  };

  const updateAdmin = async (adminId: string, adminData: Partial<Admin>) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/update`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ admin_id: adminId, ...adminData }),
      });

      if (!response.ok) {
        throw new Error('Failed to update admin');
      }

      // Trigger refetch
      setRefetchTrigger(prev => prev + 1);
    } catch (error) {
      throw error;
    }
  };

  const updateAdminStatus = async (adminId: string, isActive: boolean) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/status`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ admin_id: adminId, is_active: isActive }),
      });

      if (!response.ok) {
        throw new Error('Failed to update admin status');
      }

      // Trigger refetch
      setRefetchTrigger(prev => prev + 1);
    } catch (error) {
      throw error;
    }
  };

  const refetch = () => {
    setRefetchTrigger(prev => prev + 1);
  };

  return { 
    admins, 
    pagination, 
    loading, 
    error, 
    refetch,
    createAdmin,
    updateAdmin,
    updateAdminStatus
  };
}