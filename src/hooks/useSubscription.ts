'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface SubscriptionData {
  subscribed: boolean;
  plan: string | null;
}

export function useSubscription() {
  const { token, logout, user, refreshUserData } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get subscription status from user data
  useEffect(() => {
    if (user) {
      setSubscription({
        subscribed: user.subscribed || false,
        plan: null,
      });
    }
  }, [user]);

  const subscribe = async (packageType: '6m' | '12m' | '3y') => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/billing/checkout`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ package: packageType }),
      });

      if (response.status === 401) {
        await logout();
        window.location.href = '/login';
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create checkout session');
      }

      const data = await response.json();
      const checkoutUrl = data.data.checkout_url;

      // Redirect to Stripe Checkout
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
      setError(errorMessage);
      setLoading(false);
    }
  };

  const cancelSubscription = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/billing/cancel`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        await logout();
        window.location.href = '/login';
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to cancel subscription');
      }

      // Refresh user data to get updated subscription status
      await refreshUserData();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const openCustomerPortal = async () => {
    if (!token) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/billing/portal`, {
        method: 'POST',
        headers: {
          'Token': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        await logout();
        window.location.href = '/login';
        return;
      }

      if (response.ok) {
        const data = await response.json();
        window.location.href = data.data.portal_url;
      }
    } catch (err) {
      console.error('Error opening portal:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    subscription,
    loading,
    error,
    subscribe,
    cancelSubscription,
    openCustomerPortal,
    refetch: refreshUserData,
  };
}