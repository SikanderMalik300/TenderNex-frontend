'use client';

import { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AdminTender {
  _id: string;
  title: string;
  link: string;
  document_price: string;
  closing_date: string;
  published: boolean;
  created_at: string;
}

export interface TendersPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

interface UseAdminTendersReturn {
  tenders: AdminTender[];
  pagination: TendersPagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  updatePublishStatus: (tenderId: string, published: boolean) => Promise<void>;
}

export function useAdminTenders(
  page: number = 1,
  perPage: number = 10,
  action: 'all' | 'active' | 'expired' = 'all',
  search: string = '',
  sourceId: string = ''
): UseAdminTendersReturn {
  const { token, logout } = useAdminAuth();
  const [tenders, setTenders] = useState<AdminTender[]>([]);
  const [pagination, setPagination] = useState<TendersPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchTenders = async () => {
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
          action,
        });

        if (search) {
          params.append('search', search);
        }

        if (sourceId) {
          params.append('source', sourceId);
        }

        const response = await fetch(
          `${API_BASE_URL}/admin/tenders/view?${params.toString()}`,
          {
            method: 'POST',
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
          throw new Error('Failed to fetch tenders');
        }

        const data = await response.json();
        setTenders(data.data.items);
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

    fetchTenders();

    // Cleanup
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [token, page, perPage, action, search, sourceId, logout, refetchTrigger]);

  const updatePublishStatus = async (tenderId: string, published: boolean) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/tenders/publish`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tender_id: tenderId, published }),
      });

      if (!response.ok) {
        throw new Error('Failed to update tender status');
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

  return { tenders, pagination, loading, error, refetch, updatePublishStatus };
}