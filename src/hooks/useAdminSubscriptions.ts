'use client';

import { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Subscription {
  _id: string;
  user_id: string;
  plan: string;
  price_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string | null;
  status: string;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserWithSubscriptions {
  _id: string;
  email: string;
  company_name: string;
  contact_person: string;
  contact_number: string;
  company_registration_number: string;
  industry_segment: string;
  hq_state: string;
  annual_revenue: number;
  staff_count: number;
  branches_count: number;
  subscribed: boolean;
  is_active: boolean;
  subscriptions: Subscription[];
  created_at: string;
}

export interface SubscriptionsPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

interface ApiResponseItem {
  user: UserWithSubscriptions;
}

interface ApiResponse {
  data: {
    items: ApiResponseItem[];
    pagination: SubscriptionsPagination;
  };
}

interface UseAdminSubscriptionsReturn {
  users: UserWithSubscriptions[];
  pagination: SubscriptionsPagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAdminSubscriptions(
  page: number = 1,
  perPage: number = 10,
  search: string = ''
): UseAdminSubscriptionsReturn {
  const { token, logout } = useAdminAuth();
  const [users, setUsers] = useState<UserWithSubscriptions[]>([]);
  const [pagination, setPagination] = useState<SubscriptionsPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchSubscriptions = async () => {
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
          `${API_BASE_URL}/admin/profile_with_subscriptions?${params.toString()}`,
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
          throw new Error('Failed to fetch subscriptions');
        }

        const data: ApiResponse = await response.json();
        setUsers(data.data.items.map((item: ApiResponseItem) => item.user));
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

    fetchSubscriptions();

    // Cleanup
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [token, page, perPage, search, logout]);

  const refetch = () => {
    setLoading(true);
  };

  return { users, pagination, loading, error, refetch };
}