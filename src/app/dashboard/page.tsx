'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { TenderGrid } from '@/components/dashboard/TenderGrid';
import { Loader2, Search } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { SubscriptionGuard } from '@/components/subscription/SubscriptionGuard';

function DashboardContent() {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const isSubscribed = user?.subscribed ?? false;

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      router.replace('/admin/users');
    }
  }, [router]);

  useEffect(() => {
    if (!isLoading && !token) {
      router.push('/login');
    }
  }, [isLoading, token, router]);

  const handlePageChange = (page: number) => {
    if (!isSubscribed) {
      router.push('/subscription');
      return;
    }
    const params = new URLSearchParams();
    params.set('page', page.toString());
    if (searchQuery) params.set('search', searchQuery);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSubscribed) {
      router.push('/subscription');
      return;
    }
    const params = new URLSearchParams();
    params.set('page', '1');
    if (searchInput.trim()) {
      params.set('search', searchInput.trim());
      setSearchQuery(searchInput.trim());
    } else {
      setSearchQuery('');
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClearSearch = () => {
    if (!isSubscribed) return;
    setSearchInput('');
    setSearchQuery('');
    router.push(pathname);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!token || !user) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-1">
            Welcome back, {user.contact}!
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">Discover the latest tender opportunities</p>
        </div>

        {/* Search Bar - Wrapped in Guard */}
        <SubscriptionGuard blur={true} showOverlay={false}>
          <form onSubmit={handleSearch} className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4 mb-4 sm:mb-6 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search tenders by title..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-50 disabled:cursor-not-allowed"
                  disabled={!isSubscribed}
                />
              </div>
              <div className="flex gap-2 sm:gap-3">
                <button
                  type="submit"
                  disabled={!isSubscribed}
                  className="flex-1 sm:flex-none px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Search
                </button>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    disabled={!isSubscribed}
                    className="flex-1 sm:flex-none px-5 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </form>
        </SubscriptionGuard>

        {/* Tenders Grid */}
        <TenderGrid
          currentPage={currentPage}
          searchQuery={searchQuery}
          onPageChange={handlePageChange}
          isSubscribed={isSubscribed}
        />
      </div>
    </DashboardLayout>
  );
}

export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}