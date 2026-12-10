"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { FiLayers, FiPlus, FiRefreshCw, FiChevronLeft, FiChevronRight, FiSearch, FiEdit3 } from "react-icons/fi";
import DashboardSidebar from "@/components/DashboardSidebar";
import DynamicDataTable, { ColumnDef } from "@/components/DynamicDataTable";
import { getCollections, syncCollections, CollectionItem } from "@/lib/collectionApi";
import { getStoredZohoOrganizationId } from "@/lib/zohoApi";

const DashboardCollectionsPage = () => {
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const syncLockRef = useRef<boolean>(false);

  const fetchCollectionList = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getCollections();
      setCollections(list || []);
    } catch (err: any) {
      console.error("Failed to load collections:", err);
      // Keep empty array on error so UI gracefully handles it
      setCollections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollectionList();
  }, [fetchCollectionList]);

  // Sync Collections via POST /collections/sync with { organizationId }
  const handleSyncCollections = async () => {
    if (syncing || syncLockRef.current) return;
    syncLockRef.current = true;
    setSyncing(true);

    try {
      const orgId = getStoredZohoOrganizationId();
      const res = await syncCollections(orgId);

      const count =
        res?.data?.collectionCount ??
        res?.data?.savedCount ??
        res?.savedCount ??
        res?.collectionCount ??
        (Array.isArray(res?.data?.collections) ? res.data.collections.length : 0);

      const msg =
        res?.successMessage ||
        res?.statusDescription ||
        res?.message ||
        res?.data?.message ||
        `Collections synchronized successfully with Zoho Commerce${count ? ` (${count} items)` : ""}`;

      setSyncNotice(`${msg} &bull; ${new Date().toLocaleTimeString()}`);
      toast.success(msg);
      await fetchCollectionList();
    } catch (err: any) {
      console.error("Collections sync error:", err);
      toast.error(err?.message || "Failed to sync collections with Zoho Commerce");
    } finally {
      setSyncing(false);
      syncLockRef.current = false;
    }
  };

  // Filter collections by search query
  const filteredCollections = collections.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.collectionName && c.collectionName.toLowerCase().includes(q)) ||
      (c.handle && c.handle.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q))
    );
  });

  // Pagination calculation
  const totalCollections = filteredCollections.length;
  const totalPages = Math.max(1, Math.ceil(totalCollections / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalCollections);
  const paginatedCollections = filteredCollections.slice(startIndex, startIndex + pageSize);

  const collectionColumns: ColumnDef<CollectionItem>[] = [
    {
      header: "#",
      width: "56px",
      render: (_, index) => (
        <span className="text-[#737B8C] font-mono text-[11px]">
          {String(startIndex + index + 1).padStart(2, "0")}
        </span>
      ),
    },
    {
      header: "Collection Name",
      render: (col) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-[#111B3C] flex-shrink-0">
            <FiLayers className="text-sm text-[#FF6B35]" />
          </div>
          <div>
            <span className="font-bold text-[#111B3C] text-sm block">
              {col.name}
            </span>
            {col.collectionName && col.collectionName !== col.name && (
              <span className="text-[11px] text-[#737B8C] block">
                Code: {col.collectionName}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      header: "Handle / Slug",
      render: (col) => (
        <span className="font-mono text-[11px] text-[#737B8C] bg-[#F6F8FC] px-2 py-0.5 rounded-md border border-[#E5E8EF]">
          /{col.handle || col.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
        </span>
      ),
    },
    {
      header: "Description",
      render: (col) => (
        <span className="text-xs text-[#737B8C] max-w-xs truncate block" title={col.description}>
          {col.description ? col.description.slice(0, 60) + (col.description.length > 60 ? "..." : "") : "—"}
        </span>
      ),
    },
    {
      header: "Status / Source",
      render: (col) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
            col.source === "zoho"
              ? "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]"
              : "bg-[#F6F8FC] text-[#111B3C] border-[#E5E8EF]"
          }`}
        >
          {col.source === "zoho" ? "Zoho Commerce" : col.itemCount || col.status || "Active Collection"}
        </span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      render: (col) => (
        <Link
          href={`/admin/collections/${col.id || col.handle}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all shadow-2xs"
        >
          <FiEdit3 className="text-xs" />
          Edit
        </Link>
      ),
    },
  ];

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
              All Collections
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Curate merchandise groups, seasonal catalogs, and promotional groupings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSyncCollections}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
              title="Sync collections from Zoho Commerce"
            >
              <FiRefreshCw className={`text-xs ${syncing ? "animate-spin text-[#FF6B35]" : ""}`} />
              {syncing ? "Syncing Collections..." : "Sync Collection"}
            </button>

            <Link href="/admin/collections/new">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FF6B35]/20 cursor-pointer">
                <FiPlus className="text-sm" />
                Add New Collection
              </button>
            </Link>
          </div>
        </div>

        {syncNotice && (
          <div className="mb-6 px-4 py-3 bg-white border border-[#E5E8EF] rounded-xl text-xs text-[#111B3C] flex items-center justify-between shadow-2xs">
            <span dangerouslySetInnerHTML={{ __html: syncNotice }} />
            <button
              type="button"
              onClick={() => setSyncNotice(null)}
              className="text-[#737B8C] hover:text-[#111B3C] text-xs ml-4 cursor-pointer"
            >
              &times;
            </button>
          </div>
        )}

        {/* Search Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737B8C] text-sm" />
            <input
              type="text"
              placeholder="Search collections by name, handle, or description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all shadow-2xs"
            />
          </div>

          <div className="text-xs text-[#737B8C] flex items-center gap-2">
            <span>
              Total: <strong className="text-[#111B3C]">{filteredCollections.length}</strong> collections
            </span>
          </div>
        </div>

        {/* Collections Table Card */}
        <DynamicDataTable
          columns={collectionColumns}
          data={paginatedCollections}
          loading={loading}
          skeletonRows={pageSize}
          emptyTitle="No collections found"
          emptyDescription="Get started by creating your first collection or syncing from Zoho Commerce."
          emptyAction={
            <Link href="/admin/collections/new">
              <button className="flex items-center gap-2 px-4 py-2 bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FF6B35]/20 cursor-pointer">
                <FiPlus className="text-sm" />
                Add New Collection
              </button>
            </Link>
          }
          footer={
            <div className="p-4 bg-[#F6F8FC] border-t border-[#E5E8EF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737B8C]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="whitespace-nowrap">
                  Showing{" "}
                  <strong className="text-[#111B3C]">
                    {totalCollections > 0 ? startIndex + 1 : 0}
                  </strong>{" "}
                  to{" "}
                  <strong className="text-[#111B3C]">{endIndex}</strong> of{" "}
                  <strong className="text-[#111B3C]">{totalCollections}</strong> collections
                </span>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-[11px] text-[#737B8C]">Page Size:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      const newSize = Number(e.target.value);
                      setPageSize(newSize);
                      setCurrentPage(1);
                    }}
                    className="bg-white border border-[#E5E8EF] text-[#111B3C] text-xs font-medium rounded-lg px-2.5 py-1 pr-8 focus:outline-none focus:border-[#FF6B35] cursor-pointer shadow-2xs"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-medium mr-1 whitespace-nowrap">
                  Page {safeCurrentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safeCurrentPage <= 1 || loading}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium cursor-pointer"
                >
                  <FiChevronLeft className="text-xs" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safeCurrentPage >= totalPages || loading}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium cursor-pointer"
                >
                  Next
                  <FiChevronRight className="text-xs" />
                </button>
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default DashboardCollectionsPage;
