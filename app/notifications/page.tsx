'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationType } from '@/types/notification';
import NotificationCard from '@/components/NotificationCard';
import { useNotificationStore } from '@/app/_zustand/notificationStore';
import { 
  FaSearch, 
  FaFilter, 
  FaCheckCircle, 
  FaTrash, 
  FaSpinner,
  FaBell 
} from 'react-icons/fa';

const NotificationsPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const {
    notifications,
    total,
    page,
    totalPages,
    loading,
    error,
    selectedIds,
    filters,
    fetchNotifications,
    markSelectedAsRead,
    deleteSelectedNotifications,
    updateFilters,
    loadMore,
    markNotificationAsRead,
    deleteNotificationById
  } = useNotifications();

  const { toggleSelection, selectAll, clearSelection } = useNotificationStore();

  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [selectedType, setSelectedType] = useState<string>(filters.type || 'all');
  const [selectedStatus, setSelectedStatus] = useState<string>(
    filters.isRead === undefined ? 'all' : filters.isRead ? 'read' : 'unread'
  );

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/login');
      return;
    }
  }, [session, status, router]);

  // Sync local state with store filters
  useEffect(() => {
    setSearchTerm(filters.search || '');
    setSelectedType(filters.type || 'all');
    setSelectedStatus(
      filters.isRead === undefined ? 'all' : filters.isRead ? 'read' : 'unread'
    );
  }, [filters]);

  // Initial fetch
  useEffect(() => {
    if (session) {
      fetchNotifications();
    }
  }, [session, fetchNotifications]);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ 
      ...filters,
      search: searchTerm || undefined,
      page: 1
    });
  };

  // Handle filter changes
  const handleTypeFilter = (type: string) => {
    setSelectedType(type);
    updateFilters({
      ...filters,
      type: type === 'all' ? undefined : type as NotificationType,
      page: 1
    });
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatus(status);
    updateFilters({
      ...filters,
      isRead: status === 'all' ? undefined : status === 'read',
      page: 1
    });
  };

  // Handle bulk actions
  const handleBulkMarkAsRead = async () => {
    if (selectedIds.length > 0) {
      await markSelectedAsRead();
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length > 0 && confirm(`Are you sure you want to delete ${selectedIds.length} notification(s)?`)) {
      await deleteSelectedNotifications();
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === notifications.length) {
      clearSelection();
    } else {
      selectAll();
    }
  };

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <FaSpinner className="animate-spin text-3xl text-[#171717]" />
      </div>
    );
  }

  // Not authenticated
  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <FaBell className="text-2xl text-[#171717]" />
            <h1 className="text-3xl font-extrabold text-[#171717]">Notification Center</h1>
          </div>
          <p className="text-sm text-[#737373]">
            Manage and view all your notifications in one place
          </p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-2xs border border-[#E5E5E5] p-6 mb-6">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-[#A3A3A3] text-sm pointer-events-none" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-24 h-10 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#A3A3A3] focus:border-[#171717] focus:bg-white outline-none transition-all shadow-2xs"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 transform -translate-y-1/2 h-7 px-3.5 bg-[#171717] hover:bg-[#262626] text-white text-xs font-bold rounded-lg transition-all shadow-2xs"
              >
                Search
              </button>
            </div>
          </form>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center space-x-2">
              <FaFilter className="text-[#737373] text-xs" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#737373]">Filters:</span>
            </div>

            {/* Type Filter */}
            <select
              value={selectedType}
              onChange={(e) => handleTypeFilter(e.target.value)}
              className="h-9 px-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl text-xs font-semibold text-[#171717] focus:border-[#171717] focus:bg-white outline-none cursor-pointer shadow-2xs"
            >
              <option value="all">All Types</option>
              <option value={NotificationType.ORDER_UPDATE}>Order Updates</option>
              <option value={NotificationType.PAYMENT_STATUS}>Payment Status</option>
              <option value={NotificationType.PROMOTION}>Promotions</option>
              <option value={NotificationType.SYSTEM_ALERT}>System Alerts</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="h-9 px-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl text-xs font-semibold text-[#171717] focus:border-[#171717] focus:bg-white outline-none cursor-pointer shadow-2xs"
            >
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>

            {/* Clear Filters */}
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedStatus('all');
                updateFilters({ 
                  type: undefined, 
                  isRead: undefined, 
                  search: undefined, 
                  page: 1,
                  limit: 10,
                  sortBy: 'createdAt',
                  sortOrder: 'desc'
                });
              }}
              className="px-2 py-1 text-xs text-[#737373] hover:text-[#171717] underline font-bold"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && (
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#171717]">
                {selectedIds.length} notification(s) selected
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={handleBulkMarkAsRead}
                  className="inline-flex items-center h-8 px-3 text-xs font-bold text-[#171717] bg-white border border-[#E5E5E5] rounded-xl hover:bg-[#F5F5F5] transition-all shadow-2xs"
                >
                  <FaCheckCircle className="w-3 h-3 mr-1.5" />
                  Mark as Read
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center h-8 px-3 text-xs font-bold text-red-600 bg-white border border-[#E5E5E5] rounded-xl hover:bg-red-50 transition-all shadow-2xs"
                >
                  <FaTrash className="w-3 h-3 mr-1.5" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Select All Checkbox */}
        {notifications.length > 0 && (
          <div className="mb-4">
            <label className="flex items-center space-x-2 text-xs font-medium text-[#737373] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.length === notifications.length && notifications.length > 0}
                onChange={handleSelectAll}
                className="w-4 h-4 text-[#171717] bg-white border-[#D4D4D4] rounded focus:ring-[#171717] accent-[#171717]"
              />
              <span>Select all notifications</span>
            </label>
          </div>
        )}

        {/* Notifications List */}
        <div className="space-y-3">
          {loading && notifications.length === 0 ? (
            <div className="text-center py-12">
              <FaSpinner className="animate-spin text-2xl text-[#171717] mx-auto mb-3" />
              <p className="text-xs text-[#737373]">Loading notifications...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12 bg-white rounded-xl border border-[#E5E5E5] p-8">
              <p className="text-[#171717] font-semibold text-sm mb-1">Error loading notifications</p>
              <p className="text-[#737373] text-xs mb-4">{error}</p>
              <button
                onClick={() => fetchNotifications()}
                className="px-4 py-2 bg-[#171717] text-white text-xs font-semibold rounded-lg hover:bg-black transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-[#E5E5E5] p-8">
              <FaBell className="w-12 h-12 mx-auto text-[#A3A3A3] mb-3" />
              <h3 className="text-base font-bold text-[#171717] mb-1">No notifications found</h3>
              <p className="text-xs text-[#737373]">
                {Object.keys(filters).some(key => filters[key as keyof typeof filters] !== undefined && key !== 'page' && key !== 'limit' && key !== 'sortBy' && key !== 'sortOrder')
                  ? "Try adjusting your filters to see more notifications."
                  : "You don't have any notifications yet."}
              </p>
            </div>
          ) : (
            <>
              {notifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  isSelected={selectedIds.includes(notification.id)}
                  onToggleSelect={toggleSelection}
                  onMarkAsRead={markNotificationAsRead}
                  onDelete={async (id) => {
                    if (confirm('Are you sure you want to delete this notification?')) {
                      await deleteNotificationById(id);
                    }
                  }}
                />
              ))}

              {/* Load More Button */}
              {page < totalPages && (
                <div className="text-center pt-6">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="px-6 py-2.5 bg-[#171717] text-white text-xs font-semibold rounded-xl hover:bg-black transition-all shadow-subtle disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin inline mr-2" />
                        Loading...
                      </>
                    ) : (
                      'Load More'
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Stats */}
        {total > 0 && (
          <div className="mt-8 text-center text-sm text-gray-500">
            Showing {notifications.length} of {total} notification{total !== 1 ? 's' : ''}
            {page < totalPages && ` (Page ${page} of ${totalPages})`}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;