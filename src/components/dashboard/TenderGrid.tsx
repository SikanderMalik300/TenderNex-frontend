'use client';

import React from 'react';
import { FileText, AlertCircle } from 'lucide-react';
import { TenderCard } from './TenderCard';
import { TenderCardSkeleton } from './TenderCardSkeleton';
import { Pagination } from './Pagination';
import { SubscriptionGuard } from '@/components/subscription/SubscriptionGuard';
import { useTenders } from '@/hooks/useTenders';

interface TenderGridProps {
  currentPage: number;
  searchQuery: string;
  onPageChange: (page: number) => void;
  isSubscribed: boolean;
}

export function TenderGrid({ 
  currentPage, 
  searchQuery, 
  onPageChange, 
  isSubscribed 
}: TenderGridProps) {
  const { tenders, pagination, loading, isInitialLoad, error } = useTenders({ 
    page: currentPage, 
    search: searchQuery 
  });

  if (isInitialLoad && loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {Array.from({ length: 9 }).map((_, i) => (
          <TenderCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-red-900 mb-1">Error Loading Tenders</h3>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (tenders.length === 0 && !loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 sm:p-12 text-center">
        <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
          {searchQuery ? 'No Tenders Found' : 'No Tenders Available'}
        </h3>
        <p className="text-sm sm:text-base text-gray-600">
          {searchQuery ? 'Try adjusting your search terms' : 'Check back later for new opportunities'}
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Tenders Grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8 transition-opacity duration-200 ${
        loading && !isInitialLoad ? 'opacity-50 pointer-events-none' : 'opacity-100'
      }`}>
        {tenders.map((tender) => (
          <TenderCard key={tender._id} tender={tender} isSubscribed={isSubscribed} />
        ))}
      </div>

      {/* Pagination - Wrapped in Guard */}
      {pagination && (
        <SubscriptionGuard blur={!isSubscribed} showOverlay={false}>
          <Pagination
            pagination={pagination}
            currentPage={currentPage}
            onPageChange={onPageChange}
            disabled={loading || !isSubscribed}
          />
        </SubscriptionGuard>
      )}
    </>
  );
}