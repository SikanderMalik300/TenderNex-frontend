'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Loader2 } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { useAuth } from '@/contexts/AuthContext';

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUserData } = useAuth();

  useEffect(() => {
    // Refresh user data to get updated subscription status
    refreshUserData();
    
    // Log session_id if present (useful for debugging)
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      console.log('Payment session completed:', sessionId);
    }
  }, [refreshUserData, searchParams]);

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-6">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Payment Successful!
        </h1>
        <p className="text-gray-600 mb-6">
          Thank you for subscribing to TenderNex. Your subscription is now active and you have full access to all features.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </div>
  );
}