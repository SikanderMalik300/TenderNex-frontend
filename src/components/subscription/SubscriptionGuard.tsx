'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Crown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface SubscriptionGuardProps {
  children: React.ReactNode;
  blur?: boolean;
  showOverlay?: boolean;
}

export function SubscriptionGuard({ 
  children, 
  blur = true, 
  showOverlay = true 
}: SubscriptionGuardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const isSubscribed = user?.subscribed ?? false;

  if (isSubscribed) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Blurred/Disabled Content */}
      <div className={blur ? 'filter blur-sm pointer-events-none select-none' : 'pointer-events-none opacity-50'}>
        {children}
      </div>

      {/* Upgrade Overlay */}
      {showOverlay && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-white/90 to-gray-50/90 backdrop-blur-[2px]">
          <div className="text-center max-w-md px-6 py-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Premium Feature
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Subscribe to unlock full access to tender search, detailed views, and notification management.
            </p>
            <button
              onClick={() => router.push('/subscription')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-sm font-semibold shadow-lg hover:shadow-xl"
            >
              <Crown className="w-4 h-4" />
              View Plans
            </button>
          </div>
        </div>
      )}
    </div>
  );
}