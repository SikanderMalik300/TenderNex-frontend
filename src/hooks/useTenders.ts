'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Tender {
  _id: string;
  title: string;
  document_price: string;
  closing_date: string;
}

export interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

interface UseTendersParams {
  page: number;
  search?: string;
}

interface UseTendersReturn {
  tenders: Tender[];
  pagination: Pagination | null;
  loading: boolean;
  isInitialLoad: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTenders({ page, search }: UseTendersParams): UseTendersReturn {
  const { token, logout } = useAuth();
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
          per_page: '9',
        });
        
        if (search && search.trim().length >= 2) {
          params.append('search', search.trim());
        }

        const response = await fetch(
          `${API_BASE_URL}/get_all_tenders?${params.toString()}`,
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
          window.location.href = '/login';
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
            // Request was cancelled, ignore
            return;
          }
          setError(error.message);
        } else {
          setError('Something went wrong');
        }
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    fetchTenders();

    // Cleanup function
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [token, page, search, logout]);

  const refetch = () => {
    // Trigger re-fetch by changing a state that's in dependencies
    // This is safe because it's user-initiated
    setIsInitialLoad(true);
  };

  return { tenders, pagination, loading, isInitialLoad, error, refetch };
}