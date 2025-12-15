'use client';

import { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AdminSource {
  _id: string;
  source_url: string;
  is_active: boolean;
  subscribed_users: string[];
  created_at: string;
  updated_at: string;
}

export interface SourcesPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

interface UseAdminSourcesReturn {
  sources: AdminSource[];
  pagination: SourcesPagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createSource: (sourceUrl: string) => Promise<void>;
  toggleSourceStatus: (sourceId: string, isActive: boolean) => Promise<void>;
}

export function useAdminSources(
  page: number = 1,
  perPage: number = 10,
  search: string = ''
): UseAdminSourcesReturn {
  const { token, logout } = useAdminAuth();
  const [sources, setSources] = useState<AdminSource[]>([]);
  const [pagination, setPagination] = useState<SourcesPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchSources = async () => {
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
          `${API_BASE_URL}/admin/tender_sources/view?${params.toString()}`,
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
          throw new Error('Failed to fetch sources');
        }

        const data = await response.json();
        setSources(data.data.items);
        setPagination(data.data.pagination);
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

    fetchSources();

    // Cleanup
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [token, page, perPage, search, logout, refetchTrigger]);

  const createSource = async (sourceUrl: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/tender_sources/create`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ source_url: sourceUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create source');
      }

      // Trigger refetch
      setRefetchTrigger(prev => prev + 1);
    } catch (error) {
      throw error;
    }
  };

  const toggleSourceStatus = async (sourceId: string, isActive: boolean) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/tender_sources/status`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tender_source_id: sourceId, is_active: isActive }),
      });

      if (!response.ok) {
        throw new Error('Failed to update source status');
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

  return { sources, pagination, loading, error, refetch, createSource, toggleSourceStatus };
}