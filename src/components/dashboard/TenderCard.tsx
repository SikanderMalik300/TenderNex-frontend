'use client';

import React from 'react';
import { FileText, Calendar, DollarSign, ExternalLink, AlertCircle, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Tender } from '@/hooks/useTenders';

interface TenderCardProps {
  tender: Tender;
  isSubscribed: boolean;
}

export function TenderCard({ tender, isSubscribed }: TenderCardProps) {
  const router = useRouter();

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const daysUntilClosing = (dateString: string): number => {
    const closingDate = new Date(dateString);
    const today = new Date();
    const diffTime = closingDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleViewDetails = () => {
    if (!isSubscribed) {
      router.push('/subscription');
      return;
    }
    router.push(`/tender/${tender._id}`);
  };

  const daysLeft = daysUntilClosing(tender.closing_date);
  const isClosingSoon = daysLeft <= 7;
  const isUrgent = daysLeft <= 3;

  return (
    <div className="group relative bg-white rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 overflow-hidden">
      {isClosingSoon && (
        <div className="absolute top-0 right-0 z-10">
          <div className={`px-3 py-1.5 rounded-bl-lg text-xs font-bold flex items-center gap-1.5 ${
            isUrgent ? 'bg-red-600 text-white' : 'bg-orange-500 text-white'
          }`}>
            <AlertCircle className="w-3 h-3" />
            {daysLeft === 0 ? 'Closes Today' : `${daysLeft} Day${daysLeft === 1 ? '' : 's'} Left`}
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="flex gap-4 mb-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors leading-snug mb-2 line-clamp-2">
              {tender.title}
            </h3>
            <p className="text-xs text-gray-500 font-medium">Government Tender</p>
          </div>
        </div>

        <div className="border-t border-gray-100 my-4"></div>

        <div className="space-y-3 mb-5">
          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Document Price</p>
              <p className="text-sm font-semibold text-gray-900">{tender.document_price}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Closing Date</p>
              <p className="text-sm font-semibold text-gray-900">{formatDate(tender.closing_date)}</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleViewDetails}
          className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-300 text-sm font-medium ${
            isSubscribed 
              ? 'bg-gray-900 text-white hover:bg-blue-600 group-hover:shadow-lg'
              : 'bg-amber-600 text-white hover:bg-amber-700'
          }`}
        >
          {isSubscribed ? (
            <>
              View Full Details
              <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Subscribe to View
            </>
          )}
        </button>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-blue-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
    </div>
  );
}