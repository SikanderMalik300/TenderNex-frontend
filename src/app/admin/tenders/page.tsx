'use client';

import React, { useState, Suspense, useRef, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useAdminTenders } from '@/hooks/useAdminTenders';
import { useAdminSources } from '@/hooks/useAdminSources';
import AdminLayout from '@/components/admin/AdminLayout';
import { TableSkeleton } from '@/components/admin/skeletons/TableSkeleton';
import { Loader2, AlertCircle, FileText, Eye, EyeOff, Calendar, DollarSign, ChevronLeft, ChevronRight, Search, ExternalLink, ChevronDown, X, Check, Database } from 'lucide-react';

function TendersContent() {
  const { admin, token, isLoading: authLoading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const filterAction = (searchParams.get('filter') || 'all') as 'all' | 'active' | 'expired';
  const searchQuery = searchParams.get('search') || '';
  const sourceFilter = searchParams.get('source') || '';
  
  const [togglingTender, setTogglingTender] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [sourceSearchQuery, setSourceSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { tenders, pagination, loading, error, updatePublishStatus } = useAdminTenders(
    currentPage,
    10,
    filterAction,
    searchQuery,
    sourceFilter
  );

  // Fetch all sources (up to 100) for the dropdown
  const { sources, loading: sourcesLoading } = useAdminSources(1, 100, '');

  React.useEffect(() => {
    if (!authLoading && !token) {
      router.push('/admin/login');
    }
  }, [authLoading, token, router]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSourceDropdown(false);
        setSourceSearchQuery(''); // Reset search when closing
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleFilterChange = (filter: 'all' | 'active' | 'expired') => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('filter', filter);
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', '1');
    if (searchInput.trim()) {
      params.set('search', searchInput.trim());
    } else {
      params.delete('search');
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    const params = new URLSearchParams(searchParams.toString());
    params.delete('search');
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSourceSelect = (sourceId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', '1');
    if (sourceId) {
      params.set('source', sourceId);
    } else {
      params.delete('source');
    }
    router.push(`${pathname}?${params.toString()}`);
    setShowSourceDropdown(false);
    setSourceSearchQuery('');
  };

  const handleClearSource = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('source');
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleTogglePublish = async (tenderId: string, currentStatus: boolean) => {
    setTogglingTender(tenderId);
    try {
      await updatePublishStatus(tenderId, !currentStatus);
    } catch (error) {
      console.error('Failed to update tender status:', error);
    } finally {
      setTogglingTender(null);
    }
  };

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString('en-MY', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Filter sources based on search query in dropdown
  const filteredSources = sources.filter(source =>
    source.source_url.toLowerCase().includes(sourceSearchQuery.toLowerCase())
  );

  // Find the selected source object
  const selectedSource = sources.find(s => s._id === sourceFilter);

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

  return (
    <AdminLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Tender Management</h1>
          <p className="text-sm text-gray-600">Manage tender listings and publication status</p>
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

        {/* Filters + Total Tenders */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {/* Filter Tabs Container */}
          <div className="bg-white rounded-xl border border-gray-200 p-1 inline-flex gap-1">
            {[
              { value: 'all', label: 'All Tenders' },
              { value: 'active', label: 'Active' },
              { value: 'expired', label: 'Expired' },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => handleFilterChange(filter.value as 'all' | 'active' | 'expired')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                  filterAction === filter.value
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Total Tenders */}
          {loading ? (
            <div className="bg-white rounded-xl border border-gray-200 p-1">
              <div className="px-4 py-2 rounded-lg animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-300 rounded-xl p-1">
              <div className="px-4 py-2 rounded-lg flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-semibold text-purple-900 whitespace-nowrap">
                  Total Tenders : {pagination?.total || 0}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar + Source Filter - Single Line */}
        <form onSubmit={handleSearch} className="bg-white rounded-lg border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Title Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search tenders by title..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              />
            </div>

            {/* Source Dropdown Filter */}
            <div className="relative w-full lg:w-80" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowSourceDropdown(!showSourceDropdown)}
                disabled={sourcesLoading}
                className="w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white hover:bg-gray-50 transition-colors flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className={selectedSource ? 'text-gray-900' : 'text-gray-500'}>
                  {sourcesLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="hidden sm:inline">Loading sources...</span>
                      <span className="sm:hidden">Loading...</span>
                    </span>
                  ) : selectedSource ? (
                    <span className="flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                      <span className="truncate max-w-[200px]">{selectedSource.source_url}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span>Filter by Source</span>
                    </span>
                  )}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${showSourceDropdown ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {showSourceDropdown && !sourcesLoading && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-hidden flex flex-col">
                  {/* Search in Dropdown */}
                  <div className="p-2 border-b border-gray-200 bg-gray-50">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input
                        type="text"
                        value={sourceSearchQuery}
                        onChange={(e) => setSourceSearchQuery(e.target.value)}
                        placeholder="Search sources..."
                        className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>

                  {/* Options List */}
                  <div className="overflow-y-auto">
                    {/* All Sources Option */}
                    <button
                      type="button"
                      onClick={() => handleSourceSelect('')}
                      className={`w-full px-4 py-2.5 text-left text-sm hover:bg-purple-50 transition-colors flex items-center justify-between border-b border-gray-100 ${
                        !sourceFilter ? 'bg-purple-50 text-purple-900 font-semibold' : 'text-gray-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Database className="w-3.5 h-3.5 flex-shrink-0" />
                        All Sources
                      </span>
                      {!sourceFilter && <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />}
                    </button>

                    {/* Sources List */}
                    {filteredSources.length > 0 ? (
                      filteredSources.map((source) => (
                        <button
                          key={source._id}
                          type="button"
                          onClick={() => handleSourceSelect(source._id)}
                          className={`w-full px-4 py-2.5 text-left text-sm hover:bg-purple-50 transition-colors flex items-center justify-between ${
                            sourceFilter === source._id ? 'bg-purple-50 text-purple-900 font-semibold' : 'text-gray-700'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0 flex-1">
                            <Database className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate" title={source.source_url}>{source.source_url}</span>
                            {!source.is_active && (
                              <span className="text-xs text-red-600 bg-red-50 px-1.5 py-0.5 rounded flex-shrink-0">Inactive</span>
                            )}
                          </span>
                          {sourceFilter === source._id && <Check className="w-4 h-4 text-purple-600 flex-shrink-0 ml-2" />}
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-8 text-center">
                        <Database className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-500">No sources found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors font-medium whitespace-nowrap"
              >
                Search
              </button>
              {(searchQuery || sourceFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    handleClearSearch();
                    handleClearSource();
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
                  title="Clear all filters"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear All</span>
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Tenders Table */}
        {loading ? (
          <TableSkeleton columns={6} rows={10} />
        ) : tenders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">No Tenders Found</h3>
            <p className="text-sm text-gray-600">
              {searchQuery || sourceFilter ? 'Try adjusting your search or filter' : 'Tenders will appear here once added'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
                    <th className="text-left py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Tender Details
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Closing Date
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider w-32">
                      Publish/Unpublish
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider w-24">
                      Link
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tenders.map((tender) => (
                    <tr key={tender._id} className="hover:bg-purple-50/30 transition-colors">
                      <td className="py-4 px-4">
                        <p className="text-sm font-semibold text-gray-900 line-clamp-2">{tender.title}</p>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-gray-500" />
                          <span className="text-sm text-gray-900">{tender.document_price}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-500" />
                          <span className="text-sm text-gray-900">{formatDate(tender.closing_date)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                            tender.published
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {tender.published ? (
                              <>
                                <Eye className="w-3 h-3" />
                                Published
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3" />
                                Hidden
                              </>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => handleTogglePublish(tender._id, tender.published)}
                            disabled={togglingTender === tender._id}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                              tender.published ? 'bg-green-600' : 'bg-gray-300'
                            } ${togglingTender === tender._id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                                tender.published ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center">
                          {tender.link ? (
                            <a
                              href={tender.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                              title="Open tender link"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          ) : (
                            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gray-50 text-gray-400" title="No link available">
                              <ExternalLink className="w-4 h-4" />
                            </div>
                          )}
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
                <span className="font-semibold">{pagination.total}</span> tenders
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
      </div>
    </AdminLayout>
  );
}

export default function AdminTendersPage() {
  return (
    <Suspense fallback={
      <AdminLayout>
        <div className="p-6">
          <div className="mb-6">
            <div className="h-8 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
          </div>
          <div className="mb-6 flex gap-2">
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
          </div>
          <div className="mb-6">
            <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <TableSkeleton columns={6} rows={10} />
        </div>
      </AdminLayout>
    }>
      <TendersContent />
    </Suspense>
  );
}