"use client";
import { formatPrice } from "@/lib/money";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import itemsApi, { ZohoItem, UpdateItemPayload } from "@/lib/itemsApi";
import { syncZohoProducts, getStoredZohoOrganizationId } from "@/lib/zohoApi";
import { sanitize } from "@/lib/sanitize";
import { toast } from "react-hot-toast";
import DynamicDataTable, { ColumnDef } from "./DynamicDataTable";

import {
  FiPlus,
  FiBox,
  FiPackage,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiSearch,
  FiEye,
  FiEdit2,
  FiX,
  FiTag,
  FiLayers,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

export default function DashboardProductTable() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewSize, setViewSize] = useState<string>("10");
  const [viewIndex, setViewIndex] = useState<string>("0");
  
  // Inspect / Details Modal State (GET /items/:productId?productI=)
  const [inspectingItem, setInspectingItem] = useState<ZohoItem | null>(null);
  const [showInspectModal, setShowInspectModal] = useState<boolean>(false);
  const [loadingInspect, setLoadingInspect] = useState<boolean>(false);

  // Quick Edit Modal State (PUT /items/:productId)
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isSyncingProducts, setIsSyncingProducts] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<UpdateItemPayload>({
    internalName: "",
    currencyUomId: "USD",
    productId: "",
    price: 0,
    name: "",
    description: "",
    productTypeId: "FINISHED_GOOD",
  });

  // Fetch items from GET /items API with viewSize, viewIndex, keyword
  const loadData = useCallback(async (params?: { viewSize?: string; viewIndex?: string; keyword?: string }) => {
    setLoading(true);
    try {
      const activeKeyword = params?.keyword !== undefined ? params.keyword : searchQuery;
      const activeViewSize = params?.viewSize !== undefined ? params.viewSize : viewSize;
      const activeViewIndex = params?.viewIndex !== undefined ? params.viewIndex : viewIndex;

      const itemsList = await itemsApi.getItems({
        viewSize: activeViewSize,
        viewIndex: activeViewIndex,
        keyword: activeKeyword.trim(),
      });

      const mappedProducts = (itemsList || []).map((item: ZohoItem, index: number) => {
        const pid = String(item.productId || item.item_id || item.id || `item-${index}`).trim();
        const priceVal = typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0);
        return {
          id: pid,
          productId: pid,
          title: item.name || item.internalName || `Item ${pid}`,
          name: item.name || item.internalName || `Item ${pid}`,
          internalName: item.internalName || item.name || "",
          sku: item.sku || pid,
          price: priceVal,
          currencyUomId: item.currencyUomId || "USD",
          productTypeId: item.productTypeId || "FINISHED_GOOD",
          description: item.description || "",
          inStock: item.stock_on_hand !== undefined ? Number(item.stock_on_hand) > 0 : 1,
          mainImage: item.mainImage || item.image || "/product_placeholder.jpg",
          isOfbizItem: true,
          rawItem: item,
        };
      });

      setProducts(mappedProducts);
    } catch (err: any) {
      console.warn("Products load notice:", err);
      toast.error(err?.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Inspect (GET /items/:productId?productI=)
  const handleInspect = async (productId: string) => {
    setLoadingInspect(true);
    setShowInspectModal(true);
    try {
      const data = await itemsApi.getItemById(productId);
      setInspectingItem(data);
    } catch {
      // Fallback to local entry if direct remote fetch hits 404
      const local = products.find((p) => p.productId === productId || p.id === productId);
      if (local) {
        setInspectingItem(local.rawItem || {
          productId: local.productId || productId,
          name: local.title || local.name,
          internalName: local.internalName,
          sku: local.sku,
          price: local.price,
          currencyUomId: local.currencyUomId || "USD",
          productTypeId: local.productTypeId || "FINISHED_GOOD",
          description: local.description,
        });
      } else {
        toast.error("Failed to inspect item details");
        setShowInspectModal(false);
      }
    } finally {
      setLoadingInspect(false);
    }
  };

  const syncProductsLockRef = React.useRef<boolean>(false);

  // Sync Products via POST /zoho/products/sync with { organizationId }
  const handleSyncProducts = async () => {
    if (isSyncingProducts || syncProductsLockRef.current) return;
    syncProductsLockRef.current = true;
    setIsSyncingProducts(true);
    try {
      const orgId = getStoredZohoOrganizationId();
      const res = await syncZohoProducts(orgId);

      const count =
        res?.data?.savedCount ??
        res?.savedCount ??
        res?.data?.productCount ??
        (Array.isArray(res?.data?.products) ? res.data.products.length : 0);

      const msg =
        res?.successMessage ||
        res?.statusDescription ||
        res?.message ||
        res?.data?.message ||
        `Products synchronized successfully from Zoho Commerce${count ? ` (${count} items)` : ""}`;

      setSyncNotice(`${msg} &bull; ${new Date().toLocaleTimeString()}`);
      toast.success(msg);
      await loadData();
    } catch (err: any) {
      console.error("Products sync error:", err);
      toast.error(err?.message || "Failed to sync products with Zoho Commerce");
    } finally {
      setIsSyncingProducts(false);
      syncProductsLockRef.current = false;
    }
  };

  const handleDelete = async (productId: string, name: string) => {
    if (!confirm(`Delete "${name}" permanently? This cannot be undone.`)) return;
    const res = await apiClient.delete(`/items/${encodeURIComponent(productId)}`, { authType: "seller" });
    if (res.ok) {
      toast.success("Product deleted");
      loadData();
    } else {
      toast.error(await apiError(res, "Failed to delete product"));
    }
  };

  // Open Quick Edit
  const handleOpenEdit = (prod: any) => {
    const pid = String(prod.productId || prod.id || "");
    setEditForm({
      internalName: prod.internalName || prod.title || prod.name || "",
      currencyUomId: prod.currencyUomId || "USD",
      productId: pid,
      price: Number(prod.price) || 0,
      name: prod.title || prod.name || "",
      description: prod.description || "",
      productTypeId: prod.productTypeId || "FINISHED_GOOD",
    });
    setShowEditModal(true);
  };

  // Submit Quick edit
  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.productId.trim() || !editForm.name.trim()) {
      toast.error("Product ID and Name are required");
      return;
    }

    setIsUpdating(true);
    try {
      const res = await itemsApi.updateItem(editForm.productId, editForm);
      toast.success(res?.successMessage || res?.message || `Item ${editForm.productId} updated successfully!`);
      setShowEditModal(false);
      await loadData();
    } catch (err: any) {
      toast.error(err?.message || "Could not update the product.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Filter products by search query
  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const name = String(p.title || p.name || "").toLowerCase();
    const pid = String(p.productId || p.id || "").toLowerCase();
    const iname = String(p.internalName || "").toLowerCase();
    const sku = String(p.sku || "").toLowerCase();
    return name.includes(q) || pid.includes(q) || iname.includes(q) || sku.includes(q);
  });

  const productColumns: ColumnDef<any>[] = [
    {
      header: "#",
      width: "56px",
      render: (_, index) => (
        <span className="text-[#737B8C] font-mono text-[11px]">
          {String(index + 1).padStart(2, "0")}
        </span>
      ),
    },
    {
      header: "Product & Details",
      render: (product) => {
        const pid = String(product.productId || product.id || "");
        return (
          <div className="flex items-center gap-3.5">
            {(() => {
              const rawImage = product?.mainImage || product?.image;
              const hasCustomImage =
                rawImage &&
                typeof rawImage === "string" &&
                !rawImage.includes("product_placeholder.jpg") &&
                rawImage.trim() !== "";

              const resolvedSrc = hasCustomImage
                ? rawImage.startsWith("/") || rawImage.startsWith("http")
                  ? rawImage
                  : `/${rawImage.replace(/^\//, "")}`
                : null;

              return (
                <div className="w-11 h-11 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center flex-shrink-0 overflow-hidden p-1 shadow-2xs">
                  {resolvedSrc ? (
                    <Image
                      width={36}
                      height={36}
                      src={resolvedSrc}
                      alt={sanitize(product?.title) || "Product image"}
                      unoptimized
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <FiPackage className="text-lg text-[#A3A3A3]" />
                  )}
                </div>
              );
            })()}
            <div>
              <Link
                href={`/admin/products/${pid}`}
                className="font-bold text-[#111B3C] hover:underline cursor-pointer block"
              >
                {sanitize(product?.title || product?.name || "Untitled Product")}
              </Link>
              {product.internalName && product.internalName !== product.title && (
                <div className="text-[11px] text-[#737B8C]">
                  Internal: <span className="text-[#525252]">{sanitize(product.internalName)}</span>
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      header: "Product ID / SKU",
      render: (product, index) => {
        const pid = String(product.productId || product.id || `item-${index}`);
        return (
          <div>
            <div className="font-mono font-bold text-[#111B3C] text-[11px]">
              {pid}
            </div>
            <div className="text-[11px] text-[#737B8C] font-mono mt-0.5">
              {product?.sku ? `SKU: ${product.sku}` : "—"}
            </div>
          </div>
        );
      },
    },
    {
      header: "Type",
      render: (product) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F5F5] text-[#111B3C] border border-[#E5E8EF]">
          {product.productTypeId || "FINISHED_GOOD"}
        </span>
      ),
    },
    {
      header: "Stock Status",
      render: (product) =>
        product?.inStock ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#111B3C] text-white">
            <FiCheckCircle className="text-xs" />
            In Stock
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F5F5F5] text-[#737B8C] border border-[#E5E8EF]">
            <FiXCircle className="text-xs" />
            Out of Stock
          </span>
        ),
    },
    {
      header: "Price",
      render: (product) => {
        const priceDisplay = Number(product.price ?? product.productPrice ?? 0);
        return (
          <span className="font-bold text-sm text-[#111B3C] font-mono">
            {formatPrice(priceDisplay)}
          </span>
        );
      },
    },
    {
      header: "Actions",
      align: "right",
      render: (product, index) => {
        const pid = String(product.productId || product.id || `item-${index}`);
        return (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleInspect(pid)}
              className="p-2 text-xs font-semibold bg-white hover:bg-[#F5F5F5] text-[#111B3C] border border-[#E5E8EF] rounded-lg transition-all shadow-2xs"
              title="View details"
            >
              <FiEye className="text-xs" />
            </button>
            <button
              type="button"
              onClick={() => handleOpenEdit(product)}
              className="p-2 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white text-[#111B3C] border border-[#E5E8EF] rounded-lg transition-all shadow-2xs"
              title="Quick edit"
            >
              <FiEdit2 className="text-xs" />
            </button>
            <Link
              href={`/admin/products/${pid}`}
              className="px-2.5 py-1.5 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white border border-[#D4D4D4] rounded-lg transition-all shadow-2xs"
              title="Open full product page"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(pid, product.name || product.title || pid)}
              className="px-2.5 py-1.5 text-xs font-semibold bg-white text-red-600 hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer"
            >
              Delete
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="w-full p-6 lg:p-10 bg-[#F6F8FC] min-h-screen font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C]">
            All Products
          </h1>
          <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
            Manage your product catalog, prices and stock.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSyncProducts}
            disabled={isSyncingProducts || loading}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
            title="Sync products from Zoho Commerce"
          >
            <FiRefreshCw className={`text-xs ${isSyncingProducts ? "animate-spin text-[#FF6B35]" : ""}`} />
            {isSyncingProducts ? "Syncing Products..." : "Sync Products"}
          </button>

          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading || isSyncingProducts}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
            title="Refresh products"
          >
            <FiRefreshCw className={`text-xs ${loading ? "animate-spin text-[#FF6B35]" : ""}`} />
            Refresh
          </button>

          <Link href="/admin/products/new">
            <button className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-white text-xs font-bold rounded-xl transition-all shadow-subtle active:scale-95 cursor-pointer">
              <FiPlus className="text-sm" />
              Add Product
            </button>
          </Link>
        </div>
      </div>

      {syncNotice && (
        <div className="mb-5 px-4 py-3 bg-white border border-[#E5E8EF] rounded-xl text-xs text-[#111B3C] flex items-center justify-between shadow-2xs">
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

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData({ keyword: searchQuery, viewIndex: "0" });
          }}
          className="flex items-center gap-2 flex-1 max-w-lg"
        >
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#737B8C]" />
            <input
              type="text"
              placeholder="Search by keyword, product ID, name, or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-[#E5E8EF] rounded-xl focus:outline-none focus:border-[#111B3C] text-[#111B3C] placeholder:text-[#737B8C] shadow-2xs"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#FF6B35] hover:bg-[#E85A26] text-white text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer active:scale-95"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#737B8C]">
          <span className="font-medium">
            Showing <strong className="text-[#111B3C]">{filteredProducts.length}</strong> items
          </span>
        </div>
      </div>

      {/* Products Table Card */}
      <DynamicDataTable
        columns={productColumns}
        data={filteredProducts}
        loading={loading}
        skeletonRows={Number(viewSize) || 10}
        emptyState={
          <div className="flex flex-col items-center justify-center py-6">
            <div className="w-12 h-12 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-xl text-[#737B8C] mb-3">
              <FiBox />
            </div>
            <p className="text-xs font-bold text-[#111B3C]">
              {searchQuery ? "No products match your search" : "No products in catalog"}
            </p>
            <p className="text-[11px] text-[#737B8C] mt-1 mb-4">
              {searchQuery
                ? "Try refining your search keyword"
                : "Add your first product to get started."}
            </p>
            <Link
              href="/admin/products/new"
              className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-white text-xs font-bold rounded-xl transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              <FiPlus className="text-sm" />
              Add New Product
            </Link>
          </div>
        }
        footer={
          <div className="p-4 bg-[#F6F8FC] border-t border-[#E5E8EF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737B8C]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="whitespace-nowrap">
                Total: <strong className="text-[#111B3C]">{filteredProducts.length}</strong> items in view
              </span>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="text-[11px] text-[#737B8C]">Page Size:</span>
                <select
                  value={viewSize}
                  onChange={(e) => {
                    const newSize = e.target.value;
                    setViewSize(newSize);
                    setViewIndex("0");
                    loadData({ viewSize: newSize, viewIndex: "0" });
                  }}
                  className="bg-white border border-[#E5E8EF] text-[#111B3C] text-xs font-medium rounded-lg px-2.5 py-1 pr-8 focus:outline-none focus:border-[#FF6B35] cursor-pointer shadow-2xs"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-medium mr-1 whitespace-nowrap">
                Page {Number(viewIndex) + 1}
              </span>
              <button
                type="button"
                disabled={Number(viewIndex) <= 0 || loading}
                onClick={() => {
                  const prevIndex = String(Math.max(0, Number(viewIndex) - 1));
                  setViewIndex(prevIndex);
                  loadData({ viewIndex: prevIndex });
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F5F5F5] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium"
              >
                <FiChevronLeft className="text-xs" />
                Prev
              </button>
              <button
                type="button"
                disabled={loading || filteredProducts.length < Number(viewSize)}
                onClick={() => {
                  const nextIndex = String(Number(viewIndex) + 1);
                  setViewIndex(nextIndex);
                  loadData({ viewIndex: nextIndex });
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F5F5F5] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium"
              >
                Next
                <FiChevronRight className="text-xs" />
              </button>
            </div>
          </div>
        }
      />

      {/* ── INSPECT ITEM MODAL (GET /items/:productId?productI=) ── */}
      {showInspectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E8EF] max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E8EF]">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                  <FiEye />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#111B3C]">
                    Item Details ({inspectingItem?.productId || inspectingItem?.item_id || "..."})
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInspectModal(false)}
                className="p-1.5 rounded-lg text-[#737B8C] hover:text-[#111B3C] hover:bg-[#F5F5F5]"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {loadingInspect ? (
              <div className="py-12 text-center text-xs text-[#737B8C] flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-[#111B3C]/30 border-t-[#111B3C] rounded-full animate-spin" />
                Fetching item details from /items/:productId...
              </div>
            ) : inspectingItem ? (
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3 bg-[#F6F8FC] p-3.5 rounded-xl border border-[#E5E8EF]">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block">Product ID</span>
                    <span className="font-mono font-bold text-[#111B3C]">{inspectingItem.productId || inspectingItem.item_id}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block">SKU</span>
                    <span className="font-mono text-[#111B3C]">{inspectingItem.sku || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block">Product Name</span>
                    <span className="font-bold text-[#111B3C]">{inspectingItem.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block">Internal Name</span>
                    <span className="text-[#111B3C]">{inspectingItem.internalName || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block">Price</span>
                    <span className="font-bold text-[#111B3C]">
                      {formatPrice(inspectingItem.price ?? inspectingItem.rate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block">Product Type</span>
                    <span className="text-[#111B3C]">{inspectingItem.productTypeId || "FINISHED_GOOD"}</span>
                  </div>
                </div>

                {inspectingItem.description && (
                  <div className="bg-[#F6F8FC] p-3.5 rounded-xl border border-[#E5E8EF]">
                    <span className="text-[10px] uppercase font-bold text-[#737B8C] block mb-1">Description</span>
                    <p className="text-[#111B3C] leading-relaxed">{inspectingItem.description}</p>
                  </div>
                )}


                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E8EF]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowInspectModal(false);
                      handleOpenEdit(inspectingItem);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white font-bold"
                  >
                    Quick Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInspectModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ── QUICK EDIT MODAL (PUT /items/:productId) ── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E8EF] max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E8EF]">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                  <FiEdit2 />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#111B3C]">Edit Item ({editForm.productId})</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-lg text-[#737B8C] hover:text-[#111B3C] hover:bg-[#F5F5F5]"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                  Product ID (Parameter productId) *
                </label>
                <input
                  type="text"
                  required
                  readOnly
                  value={editForm.productId}
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-[#E5E8EF] rounded-xl text-[#737B8C] font-mono cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                    Internal Name
                  </label>
                  <input
                    type="text"
                    value={editForm.internalName}
                    onChange={(e) => setEditForm({ ...editForm, internalName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                    Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                    Currency
                  </label>
                  <input
                    type="text"
                    value={editForm.currencyUomId}
                    onChange={(e) => setEditForm({ ...editForm, currencyUomId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                  Product Type ID
                </label>
                <select
                  value={editForm.productTypeId}
                  onChange={(e) => setEditForm({ ...editForm, productTypeId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl focus:border-[#FF6B35] focus:outline-none"
                >
                  <option value="FINISHED_GOOD">Finished product</option>
                  <option value="DIGITAL_GOOD">Digital product</option>
                  <option value="SERVICE">Service</option>
                  <option value="RAW_MATERIAL">Raw material</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B8C] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl focus:border-[#FF6B35] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E8EF]">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E8EF] bg-white text-[#737B8C] hover:text-[#111B3C] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white font-bold transition-all disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isUpdating ? "Saving..." : "Update Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
