'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useAdminSources } from '@/hooks/useAdminSources';
import AdminLayout from '@/components/admin/AdminLayout';
import { StatsCardSkeleton } from '@/components/admin/skeletons/StatsCardSkeleton';
import { TableSkeleton } from '@/components/admin/skeletons/TableSkeleton';
import { Loader2, AlertCircle, Database, CheckCircle2, XCircle, Plus, ExternalLink, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

function SourcesContent() {
  const { admin, token, isLoading: authLoading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const searchQuery = searchParams.get('search') || '';
  
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [createError, setCreateError] = useState('');
  const [togglingSource, setTogglingSource] = useState<string | null>(null);

  const { sources, pagination, loading, error, createSource, toggleSourceStatus } = useAdminSources(
    currentPage,
    10,
    searchQuery
  );

  React.useEffect(() => {
    if (!authLoading && !token) {
      router.push('/admin/login');
    }
  }, [authLoading, token, router]);

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('page', '1');
    if (searchInput.trim()) {
      params.set('search', searchInput.trim());
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    router.push(pathname);
  };

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');

    if (!newSourceUrl.trim()) {
      setCreateError('Source URL is required');
      return;
    }

    try {
      await createSource(newSourceUrl.trim());
      setShowCreateModal(false);
      setNewSourceUrl('');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create source';
      setCreateError(errorMessage);
    }
  };

  const handleToggleStatus = async (sourceId: string, currentStatus: boolean) => {
    setTogglingSource(sourceId);
    try {
      await toggleSourceStatus(sourceId, !currentStatus);
    } catch (error) {
      console.error('Failed to update source status:', error);
    } finally {
      setTogglingSource(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  if (!token || !admin) {
    return null;
  }

  const activeCount = sources.filter(s => s.is_active).length;

  return (
    <AdminLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Tender Sources</h1>
            <p className="text-sm text-gray-600">Manage tender sources and their status</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all flex items-center gap-2 text-sm font-semibold shadow-lg"
          >
            <Plus className="w-4 h-4" />
            Add Source
          </button>
        </div>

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

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="bg-white rounded-lg border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search sources by URL..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Search
            </button>
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-5 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>
        </form>

        {/* Stats Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Database className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-purple-700">Total Sources</p>
                  <p className="text-2xl font-bold text-purple-900">{pagination?.total || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-green-700">Active Sources</p>
                  <p className="text-2xl font-bold text-green-900">{activeCount}</p>
                </div>
              </div>
            </div>

            
          </div>
        )}

        {/* Sources Table */}
        {loading ? (
          <TableSkeleton columns={4} rows={10} />
        ) : sources.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Database className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              {searchQuery ? 'No Sources Found' : 'No Sources Available'}
            </h3>
            <p className="text-sm text-gray-600">
              {searchQuery ? 'Try adjusting your search terms' : 'Tender sources will appear here once added'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
                    <th className="text-left py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Source URL
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Subscribers
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider w-32">
                      Active/Inactive
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sources.map((source) => (
                    <tr key={source._id} className="hover:bg-purple-50/30 transition-colors">
                      <td className="py-4 px-4">
                        <a
                          href={source.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          <Database className="w-4 h-4" />
                          <span className="truncate max-w-md">{source.source_url}</span>
                          <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                        </a>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                            {source.subscribed_users?.length || 0} users
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                            source.is_active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {source.is_active ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                Active
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3" />
                                Inactive
                              </>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => handleToggleStatus(source._id, source.is_active)}
                            disabled={togglingSource === source._id}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                              source.is_active ? 'bg-green-600' : 'bg-gray-300'
                            } ${togglingSource === source._id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                                source.is_active ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination && pagination.last_page > 1 && (
          <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-gray-600">
                Showing <span className="font-semibold">{pagination.from}</span> to{' '}
                <span className="font-semibold">{pagination.to}</span> of{' '}
                <span className="font-semibold">{pagination.total}</span> sources
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-gray-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="text-sm">Prev</span>
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                    let pageNum;
                    if (pagination.last_page <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 2) {
                      pageNum = i + 1;
                    } else if (currentPage >= pagination.last_page - 1) {
                      pageNum = pagination.last_page - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={i}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.last_page}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-gray-700"
                >
                  <span className="text-sm">Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Source Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Source</h2>

              {createError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-800">{createError}</p>
                </div>
              )}

              <form onSubmit={handleCreateSource} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-900 mb-1.5">
                    Source URL
                  </label>
                  <input
                    type="url"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="https://example.com/tenders"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setNewSourceUrl('');
                      setCreateError('');
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all text-sm font-semibold shadow-lg"
                  >
                    Add Source
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default function AdminSourcesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    }>
      <SourcesContent />
    </Suspense>
  );
}