'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { 
  Loader2, 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  Building2,
  Hash,
  User,
  FileText,
  AlertCircle,
  ExternalLink,
  Clock,
  Phone
} from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface ResponsibleOfficer {
  name?: string;
  contact_num?: string;
  details?: string;
}

interface TenderDetail {
  _id: string;
  title: string;
  document_price?: string;
  closing_date?: string;
  advertisement_date?: string;
  tender_num?: string;
  tenderer?: string;
  link?: string;
  responsible_officer?: ResponsibleOfficer[];
  created_at?: string;
  updated_at?: string;
}

export default function TenderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const [tender, setTender] = useState<TenderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const tenderId = params.id as string;

  useEffect(() => {
    if (!authLoading && !token) {
      router.push('/login');
    }
  }, [authLoading, token, router]);

  const fetchTenderDetail = useCallback(async () => {
    if (!token || !tenderId) return;
    
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `${API_BASE_URL}/get_tender_detail?tender_id=${tenderId}`,
        {
          headers: {
            'Token': token,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch tender details');
      }

      const data = await response.json();
      setTender(data.data.tender);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load tender details';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [token, tenderId]);

  useEffect(() => {
    fetchTenderDetail();
  }, [fetchTenderDetail]);

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString('en-MY', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const daysUntilClosing = (dateString: string): number => {
    const closingDate = new Date(dateString);
    const today = new Date();
    const diffTime = closingDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Helper function to check if a value exists and is not empty
  const hasValue = (value: string | undefined | null): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed !== '' && trimmed !== 'N/A' && trimmed !== 'null' && trimmed !== 'undefined';
    }
    return false;
  };

  // Check if responsible officer data exists
  const hasResponsibleOfficerData = (officers?: ResponsibleOfficer[]): boolean => {
    if (!officers || officers.length === 0) return false;
    return officers.some(officer => 
      hasValue(officer.name) || hasValue(officer.contact_num) || hasValue(officer.details)
    );
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !tender) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <main className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Error Loading Tender</h3>
              <p className="text-sm text-red-700">{error || 'Tender not found'}</p>
              <button
                onClick={() => router.push('/dashboard')}
                className="mt-4 text-sm font-medium text-red-600 hover:text-red-700 underline"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const daysLeft = hasValue(tender.closing_date) ? daysUntilClosing(tender.closing_date!) : null;
  const isClosingSoon = daysLeft !== null && daysLeft <= 7 && daysLeft >= 0;
  const isUrgent = daysLeft !== null && daysLeft <= 3 && daysLeft >= 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        {/* Header Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-gray-900 mb-2 leading-tight">
                  {tender.title}
                </h1>
                {hasValue(tender.tender_num) && (
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Hash className="w-3.5 h-3.5" />
                    <span className="font-medium">{tender.tender_num}</span>
                  </div>
                )}
              </div>
            </div>
            {isClosingSoon && (
              <div className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 flex-shrink-0 ${
                isUrgent ? 'bg-red-600 text-white' : 'bg-orange-500 text-white'
              }`}>
                <AlertCircle className="w-3.5 h-3.5" />
                {daysLeft === 0 ? 'Today' : `${daysLeft}d Left`}
              </div>
            )}
          </div>
        </div>

        {/* Key Information Grid */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Closing Date */}
          {hasValue(tender.closing_date) && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600 mb-0.5">Closing Date</p>
                  <p className="text-sm font-semibold text-gray-900">{formatDate(tender.closing_date!)}</p>
                  {daysLeft !== null && daysLeft >= 0 && (
                    <p className="text-xs text-gray-500 mt-0.5">{daysLeft} days remaining</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Document Price */}
          {hasValue(tender.document_price) && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600 mb-0.5">Document Price</p>
                  <p className="text-sm font-semibold text-gray-900">{tender.document_price}</p>
                </div>
              </div>
            </div>
          )}

          {/* Advertisement Date */}
          {hasValue(tender.advertisement_date) && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-purple-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600 mb-0.5">Advertisement Date</p>
                  <p className="text-sm font-semibold text-gray-900">{tender.advertisement_date}</p>
                </div>
              </div>
            </div>
          )}

          {/* Tenderer/Organization */}
          {hasValue(tender.tenderer) && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-orange-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600 mb-0.5">Tenderer</p>
                  <p className="text-sm font-semibold text-gray-900 truncate" title={tender.tenderer}>
                    {tender.tenderer}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Responsible Officers */}
        {hasResponsibleOfficerData(tender.responsible_officer) && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-4 h-4" />
              Responsible Officer
            </h2>
            <div className="space-y-4">
              {tender.responsible_officer!
                .filter(officer => 
                  hasValue(officer.name) || hasValue(officer.contact_num) || hasValue(officer.details)
                )
                .map((officer, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    {/* Show name if available */}
                    {hasValue(officer.name) && (
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{officer.name}</span>
                      </div>
                    )}
                    
                    {/* Show contact number if available */}
                    {hasValue(officer.contact_num) && (
                      <div className="flex items-center gap-2 mb-2 ml-10">
                        <Phone className="w-3.5 h-3.5 text-gray-500" />
                        <a 
                          href={`tel:${officer.contact_num}`}
                          className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
                        >
                          {officer.contact_num}
                        </a>
                      </div>
                    )}
                    
                    {/* Show details if available */}
                    {hasValue(officer.details) && (
                      <div className="flex items-start gap-2 ml-10">
                        <p className="text-xs text-gray-700 leading-relaxed">
                          {officer.details}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Tender Information */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Tender Information</h2>
          <div className="space-y-3">
            {hasValue(tender.tender_num) && (
              <div className="flex border-b border-gray-100 pb-3">
                <span className="text-sm font-medium text-gray-600 w-40 flex-shrink-0">Tender Number:</span>
                <span className="text-sm text-gray-900 font-medium">{tender.tender_num}</span>
              </div>
            )}
            {hasValue(tender.tenderer) && (
              <div className="flex border-b border-gray-100 pb-3">
                <span className="text-sm font-medium text-gray-600 w-40 flex-shrink-0">Organization:</span>
                <span className="text-sm text-gray-900">{tender.tenderer}</span>
              </div>
            )}
            {hasValue(tender.document_price) && (
              <div className="flex border-b border-gray-100 pb-3">
                <span className="text-sm font-medium text-gray-600 w-40 flex-shrink-0">Document Fee:</span>
                <span className="text-sm text-gray-900">{tender.document_price}</span>
              </div>
            )}
            {hasValue(tender.advertisement_date) && (
              <div className="flex border-b border-gray-100 pb-3">
                <span className="text-sm font-medium text-gray-600 w-40 flex-shrink-0">Advertised On:</span>
                <span className="text-sm text-gray-900">{tender.advertisement_date}</span>
              </div>
            )}
            {hasValue(tender.closing_date) && (
              <div className="flex">
                <span className="text-sm font-medium text-gray-600 w-40 flex-shrink-0">Closing Date:</span>
                <span className="text-sm text-gray-900">{formatDate(tender.closing_date!)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 gap-4">
          {hasValue(tender.link) && (
            <a
              href={tender.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
            >
              View Original Tender
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold"
          >
            Back to Tenders
          </button>
        </div>
      </main>
    </div>
  );
}