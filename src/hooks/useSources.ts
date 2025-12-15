'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Source } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export function useSources() {
  const { token, logout, user, updateUserNotifiedSources } = useAuth();
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const notifiedSources = user?.notified_sources || [];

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
        const response = await fetch(`${API_BASE_URL}/get_active_tender_sources`, {
          headers: {
            'Token': token,
            'Content-Type': 'application/json',
          },
          signal: abortControllerRef.current.signal,
        });

        if (response.status === 401) {
          await logout();
          window.location.href = '/login';
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch sources');
        }

        const data = await response.json();
        setSources(data.data.tnder_sources || []);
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
  }, [token, logout]);

  const toggleNotification = async (sourceId: string, currentlyEnabled: boolean) => {
    if (!token) return;

    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/notifications/source`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tender_source_id: sourceId,
          action: currentlyEnabled ? 'disable' : 'enable',
        }),
      });

      if (response.status === 401) {
        await logout();
        window.location.href = '/login';
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to update notification settings');
      }

      const data = await response.json();
      
      // Update user context with new notified_sources WITHOUT reload
      if (data.data?.notified_sources) {
        updateUserNotifiedSources(data.data.notified_sources);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Something went wrong');
      }
      throw error;
    }
  };

  const refetch = () => {
    setLoading(true);
  };

  return { 
    sources, 
    loading, 
    error, 
    toggleNotification, 
    notifiedSources,
    refetch 
  };
}