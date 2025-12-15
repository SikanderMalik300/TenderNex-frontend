'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function BillingReturnPage() {
  const router = useRouter();
  const { refreshUserData } = useAuth();

  useEffect(() => {
    const handleReturn = async () => {
      await refreshUserData();
      router.replace('/subscription');
    };

    handleReturn();
  }, [refreshUserData, router]);

  return null;
}