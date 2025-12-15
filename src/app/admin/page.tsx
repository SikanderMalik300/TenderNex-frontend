'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    // Check localStorage directly for instant redirect
    const token = localStorage.getItem('adminToken');
    
    if (token) {
      router.replace('/admin/users');
    } else {
      router.replace('/admin/login');
    }
  }, [router]);

  // Return null - no loading UI
  return null;
}