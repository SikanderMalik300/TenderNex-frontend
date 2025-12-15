'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useAdminSubscriptions, UserWithSubscriptions } from '@/hooks/useAdminSubscriptions';
import AdminLayout from '@/components/admin/AdminLayout';
import { StatsCardSkeleton } from '@/components/admin/skeletons/StatsCardSkeleton';
import { TableSkeleton } from '@/components/admin/skeletons/TableSkeleton';
import { Loader2, AlertCircle, CreditCard, CheckCircle2, Users, ChevronLeft, ChevronRight, Search, X, Eye, Download } from 'lucide-react';

// Modal Component
function SubscriptionDetailsModal({ user, onClose }: { user: UserWithSubscriptions; onClose: () => void }) {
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'canceled':
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getPlanLabel = (plan: string) => {
    switch (plan) {
      case '6m':
        return '6 Months';
      case '12m':
        return '12 Months';
      case '3y':
        return '3 Years';
      default:
        return plan;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[600px] overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">{user.company_name}</h2>
            <p className="text-sm text-purple-100">{user.email}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Modal Body - Fixed Height with Scroll */}
        <div className="p-5 overflow-y-auto" style={{ maxHeight: 'calc(600px - 72px)' }}>
          {/* User Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-600">Contact Person</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.contact_person}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Contact Number</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.contact_number}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Registration Number</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.company_registration_number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Industry Segment</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.industry_segment || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">HQ State</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.hq_state || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Annual Revenue</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">RM {user.annual_revenue?.toLocaleString() || '0'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Staff Count</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.staff_count || 0}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Branches Count</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{user.branches_count || 0}</p>
              </div>
            </div>
          </div>

          {/* Subscriptions */}
          <div>
            <p className="text-sm font-bold text-gray-900 mb-3">
              Subscription History ({user.subscriptions.length})
            </p>
            {user.subscriptions.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <CreditCard className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No subscriptions</p>
              </div>
            ) : (
              <div className="space-y-2">
                {user.subscriptions
                  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                  .map((sub, index) => (
                  <div key={sub._id} className="border border-gray-200 rounded-lg p-3 hover:border-purple-300 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <CreditCard className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-gray-900">{getPlanLabel(sub.plan)}</p>
                            {index === 0 && (
                              <span className="text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-bold">
                                LATEST
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(sub.status)}`}>
                        {sub.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-600">Started: </span>
                        <span className="font-semibold text-gray-900">{formatDate(sub.created_at)}</span>
                      </div>
                      {sub.current_period_end && (
                        <div>
                          <span className="text-gray-600">Next Payment: </span>
                          <span className="font-semibold text-gray-900">{formatDate(sub.current_period_end)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SubscriptionsContent() {
  const { admin, token, isLoading: authLoading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const searchQuery = searchParams.get('search') || '';
  
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [selectedUser, setSelectedUser] = useState<UserWithSubscriptions | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { users, pagination, loading, error } = useAdminSubscriptions(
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

  const formatDateForCSV = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'canceled':
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getPlanLabel = (plan: string) => {
    switch (plan) {
      case '6m':
        return '6 Months';
      case '12m':
        return '12 Months';
      case '3y':
        return '3 Years';
      default:
        return plan;
    }
  };

  const exportToCSV = () => {
    setIsExporting(true);

    try {
      // Comprehensive CSV Headers with all user fields
      const headers = [
        'Company Name',
        'Company Registration Number',
        'Contact Person',
        'Contact Number',
        'Email',
        'Industry Segment',
        'HQ State',
        'Annual Revenue (RM)',
        'Staff Count',
        'Branches Count',
        'Account Status',
        'Subscription Plan',
        'Subscription Status',
        'Subscription Started',
      ];

      // CSV Rows - Complete user data
      const rows = users.flatMap(user => {
        // If user has subscriptions, create a row for each subscription
        if (user.subscriptions.length > 0) {
          return user.subscriptions.map(sub => [
            user.company_name || '',
            user.company_registration_number || '',
            user.contact_person || '',
            user.contact_number || '',
            user.email || '',
            user.industry_segment || '',
            user.hq_state || '',
            user.annual_revenue ? user.annual_revenue.toLocaleString() : '0',
            user.staff_count?.toString() || '0',
            user.branches_count?.toString() || '0',
            user.is_active ? 'Active' : 'Inactive',
            getPlanLabel(sub.plan),
            sub.status.charAt(0).toUpperCase() + sub.status.slice(1),
            formatDateForCSV(sub.created_at)
          ]);
        } else {
          // If no subscriptions, create one row with basic user info
          return [[
            user.company_name || '',
            user.company_registration_number || '',
            user.contact_person || '',
            user.contact_number || '',
            user.email || '',
            user.industry_segment || '',
            user.hq_state || '',
            user.annual_revenue ? user.annual_revenue.toLocaleString() : '0',
            user.staff_count?.toString() || '0',
            user.branches_count?.toString() || '0',
            user.is_active ? 'Active' : 'Inactive',
            'N/A',
            'No Subscription',
            'N/A',
            'N/A'
          ]];
        }
      });

      // Escape CSV values
      const escapeCSV = (value: unknown): string => {
        if (value === null || value === undefined) return '';
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      };

      // Create CSV content
      const csvContent = [
        headers.map(escapeCSV).join(','),
        ...rows.map(row => row.map(escapeCSV).join(','))
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      const timestamp = new Date().toISOString().split('T')[0];
      link.setAttribute('href', url);
      link.setAttribute('download', `subscriptions_export_${timestamp}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export CSV. Please try again.');
    } finally {
      setIsExporting(false);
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

  const subscribedCount = users.filter(u => u.subscribed).length;
  const activeSubscriptions = users.reduce((sum, u) => 
    sum + u.subscriptions.filter(s => s.status === 'active').length, 0
  );

  return (
    <AdminLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Subscriptions</h1>
            <p className="text-sm text-gray-600">View user subscriptions and billing information</p>
          </div>
          <button
            onClick={exportToCSV}
            disabled={isExporting || loading || users.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export CSV
              </>
            )}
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
                placeholder="Search by name, email, or company..."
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
            <StatsCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-purple-700">Total Users</p>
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
                  <p className="text-xs font-medium text-green-700">Subscribed Users</p>
                  <p className="text-2xl font-bold text-green-900">{subscribedCount}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-blue-700">Active Subscriptions</p>
                  <p className="text-2xl font-bold text-blue-900">{activeSubscriptions}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Subscriptions Table */}
        {loading ? (
          <TableSkeleton columns={6} rows={10} />
        ) : users.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              {searchQuery ? 'No Users Found' : 'No Subscriptions Available'}
            </h3>
            <p className="text-sm text-gray-600">
              {searchQuery ? 'Try adjusting your search terms' : 'User subscriptions will appear here'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
                    <th className="text-left py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="text-left py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Current Plan
                    </th>
                    <th className="text-center py-3.5 px-4 text-xs font-bold text-purple-900 uppercase tracking-wider">
                      View Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => {
                    const activeSub = user.subscriptions.find(s => s.status === 'active');
                    
                    return (
                      <tr key={user._id} className="hover:bg-purple-50/30 transition-colors">
                        <td className="py-4 px-4">
                          <p className="text-sm font-semibold text-gray-900">{user.company_name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-gray-900">{user.contact_person}</p>
                          <p className="text-xs text-gray-500">{user.contact_number}</p>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-center">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                              user.subscribed
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {user.subscribed ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  Active
                                </>
                              ) : (
                                'Inactive'
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-center">
                            {activeSub ? (
                              <div>
                                <p className="text-sm font-semibold text-gray-900">{getPlanLabel(activeSub.plan)}</p>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold mt-1 ${getStatusColor(activeSub.status)}`}>
                                  {activeSub.status}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">No active plan</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-center">
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors group"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4 text-white" />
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

        {/* Pagination */}
        {!loading && pagination && pagination.last_page > 1 && (
          <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-gray-600">
                Showing <span className="font-semibold">{pagination.from}</span> to{' '}
                <span className="font-semibold">{pagination.to}</span> of{' '}
                <span className="font-semibold">{pagination.total}</span> users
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

      {/* Modal */}
      {selectedUser && (
        <SubscriptionDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </AdminLayout>
  );
}

export default function AdminSubscriptionsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    }>
      <SubscriptionsContent />
    </Suspense>
  );
}