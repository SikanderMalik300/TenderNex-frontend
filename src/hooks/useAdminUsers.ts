'use client';

import { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface RegisteredUser {
  _id: string;
  email: string;
  company_name: string;
  contact_person: string;
  contact_number: string;
  company_registration_number?: string;
  industry_segment?: string;
  hq_state?: string;
  annual_revenue?: number;
  staff_count?: number;
  branches_count?: number;
  is_active: boolean;
  subscribed: boolean;
  created_at: string;
}

export interface UsersPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

interface UseAdminUsersReturn {
  users: RegisteredUser[];
  pagination: UsersPagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  updateUserStatus: (userId: string, isActive: boolean) => Promise<void>;
  updateUser: (userId: string, userData: Partial<RegisteredUser>) => Promise<void>;
}

export function useAdminUsers(
  page: number = 1, 
  perPage: number = 10,
  search: string = ''
): UseAdminUsersReturn {
  const { token, logout } = useAdminAuth();
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [pagination, setPagination] = useState<UsersPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchUsers = async () => {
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

        if (search && search.trim()) {
          params.append('search', search.trim());
        }

        const response = await fetch(
          `${API_BASE_URL}/admin/users?${params.toString()}`,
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
          throw new Error('Failed to fetch users');
        }

        const data = await response.json();
        setUsers(data.data[0].items);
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

    fetchUsers();

    // Cleanup
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [token, page, perPage, search, logout, refetchTrigger]);

  const updateUserStatus = async (userId: string, isActive: boolean) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/update/status`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId, is_active: isActive }),
      });

      if (!response.ok) {
        throw new Error('Failed to update user status');
      }

      // Trigger refetch
      setRefetchTrigger(prev => prev + 1);
    } catch (error) {
      throw error;
    }
  };

  const updateUser = async (userId: string, userData: Partial<RegisteredUser>) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/update`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId, ...userData }),
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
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

  return { users, pagination, loading, error, refetch, updateUserStatus, updateUser };
}