"use client";
import DashboardSidebar from "@/components/DashboardSidebar";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { formatCategoryName } from "../../../../utils/categoryFormating";
import apiClient from "@/lib/api";
import { MdCategory } from "react-icons/md";
import { FiPlus, FiFolder, FiRefreshCw, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { syncZohoCategories, getStoredZohoOrganizationId } from "@/lib/zohoApi";
import DynamicDataTable, { ColumnDef } from "@/components/DynamicDataTable";



const DashboardCategory = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);


  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/categories");
      const data = await res.json().catch(() => null);

      let list: any[] = [];
      if (data?.data?.categories && Array.isArray(data.data.categories)) {
        list = data.data.categories;
        if (typeof data.data.savedCount === "number") {
          setSavedCount(data.data.savedCount);
        }
      } else if (data?.categories && Array.isArray(data.categories)) {
        list = data.categories;
      } else if (Array.isArray(data?.data)) {
        list = data.data;
      } else if (Array.isArray(data)) {
        list = data;
      }

      if (list.length > 0) {
        const normalized = list.map((item, idx) => {
          if (typeof item === "string") {
            return {
              id: item,
              name: item,
              categoryName: item,
              itemCount: "Active",
            };
          }
          return {
            id: item.id || item.categoryId || item.name || `cat-${idx}`,
            name: item.name || item.categoryName || `Category ${idx + 1}`,
            categoryName: item.categoryName || item.name || "",
            description: item.description || "",
            itemCount: item.itemCount || item.productCount || "Active",
          };
        });
        setCategories(normalized);
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const syncLockRef = React.useRef<boolean>(false);

  // Sync Categories via POST /zoho/categories/sync with { organizationId }
  const handleSyncCategories = async () => {
    if (syncing || syncLockRef.current) return;
    syncLockRef.current = true;
    setSyncing(true);
    try {
      const orgId = getStoredZohoOrganizationId();
      const res = await syncZohoCategories(orgId);

      const count =
        res?.data?.savedCount ??
        res?.savedCount ??
        res?.data?.categoryCount ??
        (Array.isArray(res?.data?.categories) ? res.data.categories.length : 0);

      const msg =
        res?.successMessage ||
        res?.statusDescription ||
        res?.message ||
        res?.data?.message ||
        `Categories synchronized successfully from Zoho Commerce${count ? ` (${count} categories)` : ""}`;

      setSyncNotice(`${msg} &bull; ${new Date().toLocaleTimeString()}`);
      toast.success(msg);
      await fetchCategories();
    } catch (err: any) {
      console.error("Categories sync error:", err);
      toast.error(err?.message || "Failed to sync categories with Zoho Commerce");
    } finally {
      setSyncing(false);
      syncLockRef.current = false;
    }
  };

  const totalCategories = categories.length;
  const totalPages = Math.max(1, Math.ceil(totalCategories / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalCategories);
  const paginatedCategories = categories.slice(startIndex, startIndex + pageSize);

  const categoryColumns: ColumnDef<any>[] = [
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
      header: "Category Name",
      render: (category) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-[#111B3C] flex-shrink-0">
            <FiFolder className="text-sm" />
          </div>
          <span className="font-bold text-[#111B3C] text-sm">
            {formatCategoryName(category?.name)}
          </span>
        </div>
      ),
    },
    {
      header: "Slug identifier",
      render: (category) => (
        <span className="font-mono text-[11px] text-[#737B8C]">
          /{category?.name}
        </span>
      ),
    },
    {
      header: "Inventory Volume",
      render: (category) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F6F8FC] text-[#111B3C] border border-[#E5E8EF]">
          {category?.itemCount || "Active Catalog"}
        </span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      render: (category) => (
        <Link
          href={`/admin/categories/${category?.id}`}
          className="inline-block px-3 py-1.5 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white border border-[#E5E8EF] rounded-lg transition-all shadow-2xs text-[#111B3C]"
        >
          Edit Category
        </Link>
      ),
    },
  ];

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C]">
              All Categories
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Manage the categories shown on your store.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSyncCategories}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
              title="Sync categories from Zoho Commerce"
            >
              <FiRefreshCw className={`text-xs ${syncing ? "animate-spin text-[#FF6B35]" : ""}`} />
              {syncing ? "Syncing Categories..." : "Sync Categories"}
            </button>

            <Link href="/admin/categories/new">
              <button className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-subtle active:scale-95 cursor-pointer">
                <FiPlus className="text-sm" />
                Add New Category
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

        {/* Categories Table Card */}
        <DynamicDataTable
          columns={categoryColumns}
          data={paginatedCategories}
          loading={loading}
          skeletonRows={pageSize}
          emptyTitle="No categories found"
          emptyDescription="Get started by adding your first product category."
          emptyAction={
            <Link href="/admin/categories/new">
              <button className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-bold shadow-xs active:scale-95 cursor-pointer">
                <FiPlus className="text-sm" />
                Add New Category
              </button>
            </Link>
          }
          footer={
            <div className="p-4 bg-[#F6F8FC] border-t border-[#E5E8EF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737B8C]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="whitespace-nowrap">
                  Showing{" "}
                  <strong className="text-[#111B3C]">
                    {totalCategories > 0 ? startIndex + 1 : 0}
                  </strong>{" "}
                  to{" "}
                  <strong className="text-[#111B3C]">{endIndex}</strong> of{" "}
                  <strong className="text-[#111B3C]">{totalCategories}</strong> categories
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
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F5F5F5] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium"
                >
                  <FiChevronLeft className="text-xs" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safeCurrentPage >= totalPages || loading}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F5F5F5] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium"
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

export default DashboardCategory;

