'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useSources } from '@/hooks/useSources';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { SourcesTableSkeleton } from '@/components/sources/SourcesTableSkeleton';
import { StatsCardsSkeleton } from '@/components/sources/StatsCardsSkeleton';
import { Loader2, AlertCircle, ExternalLink, Database, BellOff, CheckCircle2, Lock, Crown } from 'lucide-react';

export default function SourcesPage() {
  const router = useRouter();
  const { token, isLoading: authLoading, user } = useAuth();
  const { sources, loading, error, toggleNotification, notifiedSources } = useSources();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const isSubscribed = user?.subscribed ?? false;

  useEffect(() => {
    if (!authLoading && !token) {
      router.push('/login');
    }
  }, [token, authLoading, router]);

  const handleToggle = async (sourceId: string, currentlyEnabled: boolean) => {
    if (!isSubscribed) {
      router.push('/subscription');
      return;
    }
    setTogglingId(sourceId);
    try {
      await toggleNotification(sourceId, currentlyEnabled);
    } finally {
      setTogglingId(null);
    }
  };

  const enabledCount = notifiedSources.length;
  const totalCount = sources.length;

  if (authLoading || !token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header Section */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Tender Sources</h1>
              <p className="text-sm text-gray-600">
                Configure which sources send you notifications
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Warning */}
        {!isSubscribed && (
          <div className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-900">Premium Feature</p>
                <p className="text-xs text-amber-700 mt-1">
                  Subscribe to enable email notifications from tender sources.
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push('/subscription')}
              className="px-4 py-2 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700 transition-colors flex items-center gap-2 flex-shrink-0 shadow-lg hover:shadow-xl"
            >
              <Crown className="w-4 h-4" />
              Subscribe
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-red-900 mb-1">Error</h3>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton for Stats Cards */}
        {loading && sources.length === 0 ? (
          <StatsCardsSkeleton />
        ) : (
          sources.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Database className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-blue-700">Total Sources</p>
                    <p className="text-2xl font-bold text-blue-900">{totalCount}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-green-700">Enabled</p>
                    <p className="text-2xl font-bold text-green-900">{enabledCount}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center">
                    <BellOff className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-700">Disabled</p>
                    <p className="text-2xl font-bold text-gray-900">{totalCount - enabledCount}</p>
                  </div>
                </div>
              </div>
            </div>
          )
        )}

        {/* Loading Skeleton for Table */}
        {loading && sources.length === 0 ? (
          <SourcesTableSkeleton />
        ) : sources.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Database className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">No Sources Available</h3>
            <p className="text-sm text-gray-600">Tender sources will appear here once configured</p>
          </div>
        ) : (
          <div className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden relative ${!isSubscribed ? 'pointer-events-none' : ''}`}>
            {/* Blur Overlay for Non-Subscribers */}
            {!isSubscribed && (
              <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px] z-10 pointer-events-none"></div>
            )}
            
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-3.5 px-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Source URL
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-gray-700 uppercase tracking-wider w-40">
                      Notifications
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sources.map((source) => {
                    const isEnabled = notifiedSources.includes(source._id);
                    const isToggling = togglingId === source._id;

                    return (
                      <tr key={source._id} className="hover:bg-gray-50 transition-colors group">
                        <td className="py-4 px-4">
                          <a
                            href={source.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium group/link"
                          >
                            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover/link:bg-blue-100 transition-colors">
                              <Database className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="truncate max-w-md">{source.source_url}</span>
                            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                          </a>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-center gap-3">
                            <span className={`text-xs font-medium ${isEnabled ? 'text-green-600' : 'text-gray-500'}`}>
                              {isEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                            <button
                              onClick={() => handleToggle(source._id, isEnabled)}
                              disabled={isToggling || !isSubscribed}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                isEnabled ? 'bg-blue-600' : 'bg-gray-300'
                              } ${(isToggling || !isSubscribed) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                                  isEnabled ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}