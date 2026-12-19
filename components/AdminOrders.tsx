"use client";
import { formatPrice } from "@/lib/money";

// *********************
// Role of the component: Component that displays all orders on admin dashboard page
// Name of the component: AdminOrders.tsx
// Version: 2.0 (Integrated DynamicDataTable, Order Sync POST /orders/sync, and /orders?input= JSON parameters)
// *********************

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import apiClient from "@/lib/api";
import { syncZohoOrders, getStoredZohoOrganizationId } from "@/lib/zohoApi";
import { toast } from "react-hot-toast";
import DynamicDataTable, { ColumnDef } from "./DynamicDataTable";
import OrdersReportDialog from "./OrdersReportDialog";
import { FaBagShopping } from "react-icons/fa6";
import {
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiXCircle,
  FiRefreshCw,
  FiSearch,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiInbox,
  FiFilter,
  FiChevronDown,
  FiDownload,
} from "react-icons/fi";

export interface OrderItemRecord {
  id: string | number;
  orderId?: string | number;
  name?: string;
  customerName?: string;
  lastname?: string;
  email?: string;
  country?: string;
  paymentMethod?: string;
  status?: string;
  statusId?: string;
  total?: number | string;
  grandTotal?: number | string;
  orderTotal?: number | string;
  dateTime?: string;
  orderDate?: string;
  entryDate?: string;
  [key: string]: any;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderItemRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewSize, setViewSize] = useState<string>("10");
  const [viewIndex, setViewIndex] = useState<string>("0");
  const [totalCount, setTotalCount] = useState<number>(0);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  // Load orders using /orders?input= (Operation Input Parameters in JSON)
  const loadOrders = useCallback(
    async (params?: {
      viewSize?: string;
      viewIndex?: string;
      search?: string;
      status?: string;
    }) => {
      setLoading(true);
      const activeViewSize = params?.viewSize !== undefined ? params.viewSize : viewSize;
      const activeViewIndex = params?.viewIndex !== undefined ? params.viewIndex : viewIndex;
      const activeSearch = params?.search !== undefined ? params.search : searchQuery;
      const activeStatus = params?.status !== undefined ? params.status : statusFilter;

      try {
        // Build JSON operation input parameters
        const inputParams: Record<string, any> = {
          viewSize: Number(activeViewSize) || 10,
          viewIndex: Number(activeViewIndex) || 0,
        };

        if (activeSearch && activeSearch.trim()) {
          inputParams.keyword = activeSearch.trim();
        }
        if (activeStatus && activeStatus !== "all") {
          inputParams.status = activeStatus;
        }

        const inputJson = JSON.stringify(inputParams);
        const endpoint = `/orders?input=${encodeURIComponent(inputJson)}`;

        const response = await apiClient.get(endpoint);
        const data = await response.json().catch(() => null);

        let list: OrderItemRecord[] = [];
        if (Array.isArray(data?.orders)) {
          list = data.orders;
        } else if (Array.isArray(data?.data?.orders)) {
          list = data.data.orders;
        } else if (Array.isArray(data?.data)) {
          list = data.data;
        } else if (Array.isArray(data)) {
          list = data;
        }

        setOrders(list);
        setTotalCount(
          Number(
            data?.pagination?.total ??
              data?.data?.total ??
              data?.data?.orderCount ??
              list.length
          )
        );
      } catch (err) {
        console.error("Failed to load orders:", err);
        setOrders([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [viewSize, viewIndex, searchQuery, statusFilter]
  );

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Order Sync: POST /orders/sync with { "organizationId": "string" }
  const handleOrderSync = async () => {
    setIsSyncing(true);
    const toastId = toast.loading("Synchronizing orders with Zoho Commerce...");
    try {
      const storedOrg = getStoredZohoOrganizationId();
      const organizationId = storedOrg || "string";

      const response = await apiClient.post("/orders/sync", {
        organizationId,
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok || response.status === 200) {
        toast.success(
          result?.successMessage ||
            result?.message ||
            result?.data?.message ||
            "Orders synchronized successfully! 🎉",
          { id: toastId }
        );
        // Refresh orders list
        await loadOrders({ viewIndex: "0" });
        setViewIndex("0");
      } else {
        const errorMsg =
          result?.errorDescription ||
          result?.errorMessage ||
          result?.message ||
          result?.error ||
          "Order sync could not be completed";
        toast.error(errorMsg, { id: toastId });
      }
    } catch (err: any) {
      console.error("Order sync error:", err);
      toast.error(err?.message || "Failed to trigger order synchronization", {
        id: toastId,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Client-side filtering when search is applied locally
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const id = String(order?.id || order?.orderId || "");
      const name = `${order?.name || ""} ${order?.lastname || ""} ${order?.customerName || ""}`.toLowerCase();
      const email = String(order?.email || "").toLowerCase();
      const term = searchQuery.toLowerCase().trim();

      const matchesSearch =
        !term || id.includes(term) || name.includes(term) || email.includes(term);

      const status = String(order?.status || order?.statusId || "").toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "delivered" && (status === "delivered" || status === "completed")) ||
        (statusFilter === "shipped" && status === "shipped") ||
        (statusFilter === "processing" && (status === "processing" || status === "pending")) ||
        (statusFilter === "cancelled" && status === "cancelled");

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const getStatusBadge = (status?: string) => {
    const s = String(status || "processing").toLowerCase();
    switch (s) {
      case "delivered":
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#111B3C] text-white">
            <FiCheckCircle className="text-xs" />
            <span>Delivered</span>
          </span>
        );
      case "shipped":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 text-slate-700 border border-slate-200">
            <FiTruck className="text-xs" />
            <span>Shipped</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200">
            <FiXCircle className="text-xs" />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F5F5F5] text-[#737B8C] border border-[#E5E8EF]">
            <FiClock className="text-xs" />
            <span className="capitalize">{status || "Processing"}</span>
          </span>
        );
    }
  };

  const columns: ColumnDef<OrderItemRecord>[] = [
    {
      header: "#",
      width: "56px",
      align: "left",
      render: (_row, idx) => (
        <span className="text-[#737B8C] font-mono text-[11px]">
          {String(Number(viewIndex) * Number(viewSize) + idx + 1).padStart(2, "0")}
        </span>
      ),
    },
    {
      header: "Order ID",
      align: "left",
      render: (order) => {
        const orderId = String(order?.id || order?.orderId || "—");
        return (
          <Link
            href={`/admin/orders/${orderId}`}
            className="group inline-flex items-center gap-1.5 font-mono font-bold text-[#111B3C] hover:underline"
          >
            <span>#{orderId}</span>
          </Link>
        );
      },
    },
    {
      header: "Customer / Destination",
      align: "left",
      render: (order) => {
        const fullName =
          order?.name || order?.lastname
            ? `${order?.name || ""} ${order?.lastname || ""}`.trim()
            : order?.customerName || "Customer";
        const email = order?.email || "—";
        const country = order?.country || order?.city || "Global";

        return (
          <div>
            <div className="font-bold text-[#111B3C]">{fullName}</div>
            <div className="text-[11px] text-[#737B8C] mt-0.5">
              <span>{country}</span>
              {email !== "—" && (
                <>
                  <span className="mx-1">•</span>
                  <span className="font-mono text-[10px]">{email}</span>
                </>
              )}
            </div>
          </div>
        );
      },
    },
    {
      header: "Payment Method",
      align: "left",
      render: (order) => (
        <span className="text-xs text-[#737B8C] font-medium">
          {order?.paymentMethod || "Not recorded"}
        </span>
      ),
    },
    {
      header: "Order Status",
      align: "left",
      render: (order) => getStatusBadge(order?.status || order?.statusId),
    },
    {
      header: "Total Amount",
      align: "left",
      render: (order) => {
        const rawTotal =
          order?.total !== undefined
            ? order.total
            : order?.grandTotal !== undefined
            ? order.grandTotal
            : order?.orderTotal || 0;
        const numTotal = Number(rawTotal);
        return (
          <span className="font-bold text-sm text-[#111B3C] font-display">
            {formatPrice(numTotal)}
          </span>
        );
      },
    },
    {
      header: "Order Date",
      align: "left",
      render: (order) => {
        const rawDate = order?.dateTime || order?.orderDate || order?.entryDate;
        return (
          <span className="text-[#737B8C] text-[11px]">
            {rawDate
              ? new Date(rawDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Recent"}
          </span>
        );
      },
    },
    {
      header: "Actions",
      align: "right",
      render: (order) => {
        const orderId = String(order?.id || order?.orderId || "");
        return (
          <div className="flex items-center justify-end">
            <Link
              href={`/admin/orders/${orderId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white border border-[#D4D4D4] rounded-lg transition-all shadow-2xs"
            >
              <FiEye className="text-xs" />
              <span>View Details</span>
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <div className="w-full p-6 lg:p-10 bg-[#F6F8FC] min-h-screen font-sans">
      {/* ── HEADER BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
            Orders Management
          </h1>
          <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
            Track customer orders and their delivery status.
          </p>
        </div>

        {/* Action Buttons: Order Sync */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] hover:border-[#111B3C] transition-all shadow-2xs cursor-pointer"
            title="Download orders with customer details"
          >
            <FiDownload className="text-sm" />
            <span>Download Report</span>
          </button>
          <button
            type="button"
            onClick={handleOrderSync}
            disabled={isSyncing}
            className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-white text-xs font-bold rounded-xl transition-all shadow-subtle active:scale-95 disabled:opacity-50 cursor-pointer"
            title="Sync orders from Zoho Commerce"
          >
            <FiRefreshCw className={`text-sm ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Order Sync"}</span>
          </button>
        </div>
      </div>

      <OrdersReportDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        initialStatus={statusFilter}
      />

      {/* ── SEARCH & FILTER CONTROLS ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#737B8C]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setViewIndex("0");
                loadOrders({ search: searchQuery, viewIndex: "0" });
              }
            }}
            placeholder="Search orders by ID, customer, email..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E8EF] rounded-xl text-xs text-[#111B3C] placeholder:text-[#737B8C] focus:outline-none focus:border-[#111B3C] transition-all shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex items-center gap-2 bg-white border border-[#E5E8EF] rounded-xl pl-3 pr-2 py-1.5 shadow-2xs transition-colors focus-within:border-[#FF6B35] focus-within:ring-2 focus-within:ring-[#FF6B35]/15">
            <FiFilter className="text-xs text-[#737B8C]" />
            <select
              value={statusFilter}
              onChange={(e) => {
                const newStatus = e.target.value;
                setStatusFilter(newStatus);
                setViewIndex("0");
                loadOrders({ status: newStatus, viewIndex: "0" });
              }}
              aria-label="Filter orders by status"
              className="appearance-none border-0 bg-transparent py-0.5 pl-0 pr-6 text-xs font-semibold text-[#111B3C] outline-none ring-0 shadow-none focus:outline-none focus:ring-0 focus-visible:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <FiChevronDown className="pointer-events-none absolute right-3 text-xs text-[#737B8C]" />
          </div>

          <button
            type="button"
            onClick={() => loadOrders()}
            disabled={loading}
            className="p-2.5 bg-white border border-[#E5E8EF] hover:bg-[#F6F8FC] rounded-xl text-xs text-[#111B3C] transition-all shadow-2xs cursor-pointer"
            title="Refresh Order Feed"
          >
            <FiRefreshCw className={`text-xs ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── DYNAMIC DATA TABLE WITH SKELETON & PAGINATION ── */}
      <DynamicDataTable
        columns={columns}
        data={filteredOrders}
        loading={loading}
        skeletonRows={Number(viewSize) || 10}
        keyExtractor={(row, idx) => String(row?.id || row?.orderId || idx)}
        emptyIcon={<FiInbox className="text-4xl text-[#737B8C]" />}
        emptyTitle="No orders found"
        emptyDescription={
          searchQuery
            ? `No order matches "${searchQuery}". Try adjusting your filters.`
            : "No customer orders have been recorded or synchronized yet."
        }
        emptyAction={
          <button
            type="button"
            onClick={handleOrderSync}
            disabled={isSyncing}
            className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-white text-xs font-bold rounded-xl transition-all shadow-xs active:scale-95 cursor-pointer"
          >
            <FiRefreshCw className={`text-sm ${isSyncing ? "animate-spin" : ""}`} />
            <span>Order Sync</span>
          </button>
        }
        footer={
          <div className="p-4 bg-[#F6F8FC] border-t border-[#E5E8EF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737B8C]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="whitespace-nowrap">
                Total: <strong className="text-[#111B3C]">{filteredOrders.length}</strong> items in view
                {totalCount > filteredOrders.length && (
                  <span className="text-[#737B8C] ml-1">({totalCount} total)</span>
                )}
              </span>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="text-[11px] text-[#737B8C]">Page Size:</span>
                <select
                  value={viewSize}
                  onChange={(e) => {
                    const newSize = e.target.value;
                    setViewSize(newSize);
                    setViewIndex("0");
                    loadOrders({ viewSize: newSize, viewIndex: "0" });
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
                  loadOrders({ viewIndex: prevIndex });
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium cursor-pointer"
              >
                <FiChevronLeft className="text-xs" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={loading || filteredOrders.length < Number(viewSize)}
                onClick={() => {
                  const nextIndex = String(Number(viewIndex) + 1);
                  setViewIndex(nextIndex);
                  loadOrders({ viewIndex: nextIndex });
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs text-xs font-medium cursor-pointer"
              >
                <span>Next</span>
                <FiChevronRight className="text-xs" />
              </button>
            </div>
          </div>
        }
      />
    </div>
  );
}
