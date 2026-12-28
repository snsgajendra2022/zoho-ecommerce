"use client";
import { formatPrice } from "@/lib/money";

import React, { useState, useEffect, useMemo } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Image from "next/image";
import Link from "next/link";
import {
  FiUsers,
  FiShoppingBag,
  FiPackage,
  FiArrowUpRight,
  FiPlus,
  FiLayers,
  FiActivity,
  FiSearch,
  FiCheckCircle,
  FiShield,
  FiUploadCloud,
  FiRefreshCw,
  FiDownload,
} from "react-icons/fi";
import { MdOutlineDashboard, MdPalette, MdStorefront, MdCurrencyRupee } from "react-icons/md";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import itemsApi from "@/lib/itemsApi";
import { FEATURES } from "@/lib/features";
import { DashboardSkeleton } from "@/components/skeletons/DashboardSkeletons";

export default function AdminDashboardPage() {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "1y">("30d");
  const [userFilter, setUserFilter] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [zohoConnected, setZohoConnected] = useState<boolean>(false);
  const [stores, setStores] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const fetchAllDashboardData = async () => {
    try {
      const [usersRes, ordersRes, productsRes, categoriesRes, zohoStatusRes, zohoOrgsRes] =
        await Promise.allSettled([
          FEATURES.users ? apiClient.get("/users") : Promise.reject(new Error("users module off")),
          apiClient.get("/orders"),
          itemsApi.getItems({ viewSize: "100", viewIndex: "0", keyword: "" }),
          apiClient.get("/categories"),
          apiClient.get("/zoho/status"),
          apiClient.get("/zoho/organizations"),
        ]);

      if (usersRes.status === "fulfilled" && usersRes.value.ok) {
        const u = await usersRes.value.json().catch(() => null);
        let list: any[] = [];
        if (Array.isArray(u?.data?.users)) list = u.data.users;
        else if (Array.isArray(u?.users)) list = u.users;
        else if (Array.isArray(u?.data)) list = u.data;
        else if (Array.isArray(u)) list = u;
        setUsers(list);
      } else {
        setUsers([]);
      }

      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const o = await ordersRes.value.json().catch(() => null);
        let list: any[] = [];
        if (Array.isArray(o?.data?.orders)) list = o.data.orders;
        else if (Array.isArray(o?.orders)) list = o.orders;
        else if (Array.isArray(o?.data)) list = o.data;
        else if (Array.isArray(o)) list = o;
        // The backend sends orderDate; the charts read dateTime
        setOrders(list.map((o: any) => ({ ...o, id: o.id || o.orderId, dateTime: o.dateTime || o.orderDate })));
      } else {
        setOrders([]);
      }

      if (productsRes.status === "fulfilled" && Array.isArray(productsRes.value)) {
        setProducts(productsRes.value);
      } else {
        setProducts([]);
      }

      if (categoriesRes.status === "fulfilled" && categoriesRes.value.ok) {
        const c = await categoriesRes.value.json().catch(() => null);
        let list: any[] = [];
        if (Array.isArray(c?.data?.categories)) list = c.data.categories;
        else if (Array.isArray(c?.categories)) list = c.categories;
        else if (Array.isArray(c?.data)) list = c.data;
        else if (Array.isArray(c)) list = c;
        setCategories(list);
      } else {
        setCategories([]);
      }

      if (zohoStatusRes.status === "fulfilled" && zohoStatusRes.value.ok) {
        const s = await zohoStatusRes.value.json().catch(() => null);
        setZohoConnected(Boolean(s?.connected || s?.data?.connected));
      }

      if (zohoOrgsRes.status === "fulfilled" && zohoOrgsRes.value.ok) {
        const orgsData = await zohoOrgsRes.value.json().catch(() => null);
        const storeList = Array.isArray(orgsData?.data?.organizations)
          ? orgsData.data.organizations
          : Array.isArray(orgsData?.organizations)
          ? orgsData.organizations
          : [];
        setStores(storeList);
      }
    } catch (err) {
      console.error("Error fetching live dashboard metrics:", err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    fetchAllDashboardData();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchAllDashboardData();
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Dashboard metrics synchronized with live storefront!", {
        icon: "🔄",
      });
    }, 400);
  };

  // Filter orders by time range
  const filteredOrders = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const rangeDays = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : timeRange === "90d" ? 90 : 365;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - rangeDays);

    return list.filter((order) => {
      if (!order || !order.dateTime) return true;
      const orderDate = new Date(order.dateTime);
      return !isNaN(orderDate.getTime()) ? orderDate >= cutoffDate : true;
    });
  }, [orders, timeRange]);

  // Gross revenue computed from filtered orders
  const totalRevenue = useMemo(() => {
    return filteredOrders.reduce((sum, order) => {
      const val = Number(order.total || order.orderTotal || 0);
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [filteredOrders]);

  // Compute daily velocity chart over the last 7 days from live orders
  const chartData = useMemo(() => {
    const days: { day: string; fullDate: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString("en-US", { weekday: "short" });
      const fullDateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

      const dayOrders = filteredOrders.filter((o) => {
        if (!o.dateTime) return false;
        const od = new Date(o.dateTime);
        return (
          od.getFullYear() === d.getFullYear() &&
          od.getMonth() === d.getMonth() &&
          od.getDate() === d.getDate()
        );
      });

      const dayRevenue = dayOrders.reduce((sum, o) => sum + (Number(o.total || 0) || 0), 0);
      days.push({
        day: dayStr,
        fullDate: fullDateStr,
        revenue: dayRevenue,
        orders: dayOrders.length,
      });
    }
    return days;
  }, [filteredOrders]);

  const maxRevenue = useMemo(() => {
    return Math.max(...chartData.map((d) => d.revenue), 1);
  }, [chartData]);

  const maxOrdersInChart = useMemo(() => {
    return Math.max(...chartData.map((d) => d.orders), 1);
  }, [chartData]);

  const peakDay = useMemo(() => {
    return chartData.reduce((prev, current) => (current.revenue > prev.revenue ? current : prev), chartData[0]);
  }, [chartData]);

  const avgOrders = useMemo(() => {
    const total = chartData.reduce((sum, d) => sum + d.orders, 0);
    return Math.round(total / (chartData.length || 1));
  }, [chartData]);

  // Compute live category share distribution based on catalog products
  const categoryShare = useMemo(() => {
    const counts: Record<string, number> = {};

    products.forEach((p) => {
      const name = p.category?.name || p.categoryName || p.categoryId || "General";
      counts[name] = (counts[name] || 0) + 1;
    });

    categories.forEach((c) => {
      const name = typeof c === "string" ? c : c.name || c.categoryName;
      if (name && !counts[name]) {
        counts[name] = 0;
      }
    });

    const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);
    if (totalCount === 0) return [];

    const colors = ["bg-[#FF6B35]", "bg-[#111B3C]", "bg-[#111B3C]", "bg-[#111B3C]", "bg-[#10B981]"];

    return Object.entries(counts)
      .map(([name, count], idx) => ({
        name,
        count,
        percent: Math.round((count / totalCount) * 100),
        color: colors[idx % colors.length],
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [products, categories]);

  // Real Export Report CSV Generator
  const handleExportReport = () => {
    const orderList = Array.isArray(orders) ? orders : [];
    if (orderList.length === 0) {
      toast.error("No orders available to export.");
      return;
    }
    const headers = ["Order ID", "Customer Name", "Email", "Date", "Status", "Total (INR)"];
    const rows = orderList.map((o) => [
      `"${o.id || ""}"`,
      `"${[o.name, o.lastname].filter(Boolean).join(" ") || "Customer"}"`,
      `"${o.email || ""}"`,
      `"${o.dateTime ? new Date(o.dateTime).toISOString() : ""}"`,
      `"${o.status || "Pending"}"`,
      `"${typeof o.total === "number" ? o.total : Number(o.total || 0)}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `storefront-orders-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Order report exported successfully! 📊");
  };

  const filteredUsers = (Array.isArray(users) ? users : []).filter(
    (u) =>
      u?.name?.toLowerCase().includes(userFilter.toLowerCase()) ||
      u?.email?.toLowerCase().includes(userFilter.toLowerCase()) ||
      u?.role?.toLowerCase().includes(userFilter.toLowerCase()) ||
      u?.userLoginId?.toLowerCase().includes(userFilter.toLowerCase())
  );

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto scroll-smooth">
        {/* ── TOP EXECUTIVE BAR ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  zohoConnected || stores.length > 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-[#F6F8FC] text-[#737B8C] border-[#E5E8EF]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    zohoConnected || stores.length > 0 ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"
                  }`}
                />
                {zohoConnected || stores.length > 0 ? "Zoho Commerce Connected" : "Zoho not connected"}
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight font-display">
              Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-0.5">
              Sales, orders and catalog at a glance.
              {stores.length > 0 && (
                <span className="ml-2 font-medium text-[#111B3C]">
                  • Connected Stores: {stores.map((s) => s.name || s.organization_id).join(", ")}
                </span>
              )}
            </p>
          </div>

          {/* Quick Actions Header */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Time range selector */}
            <div className="flex items-center p-1 bg-white border border-[#E5E8EF] rounded-xl shadow-xs">
              {(["7d", "30d", "90d", "1y"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                    timeRange === range
                      ? "bg-[#111B3C] text-white shadow-xs"
                      : "text-[#737B8C] hover:text-[#111B3C] hover:bg-[#F6F8FC]"
                  }`}
                >
                  {range.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] rounded-xl transition-all shadow-xs hover:border-[#111B3C]/30 cursor-pointer active:scale-95"
              title="Refresh Data"
            >
              <FiRefreshCw className={`text-xs ${isRefreshing ? "animate-spin text-[#FF6B35]" : ""}`} />
            </button>

            {/* Export */}
            <button
              onClick={handleExportReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-semibold transition-all shadow-xs hover:border-[#111B3C]/30 cursor-pointer active:scale-95"
            >
              <FiDownload className="text-xs text-[#FF6B35]" />
              <span>Export Report</span>
            </button>

            {/* Add Product Primary CTA */}
            <Link
              href="/admin/products/new"
              className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-subtle active:scale-95 cursor-pointer"
            >
              <FiPlus className="text-sm" />
              <span>Add Product</span>
            </Link>
          </div>
        </div>

        {isLoadingData ? (
          <DashboardSkeleton showUsers={FEATURES.users} />
        ) : (
          <>
        {/* ── 6 EXECUTIVE KPI STAT CARDS ── */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${FEATURES.users ? "xl:grid-cols-6" : "xl:grid-cols-5"} gap-4 mb-8`}>
          {/* Card 1: Total Revenue */}
          <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs     rounded-2xl p-5 border border-[#E5E8EF] shadow-xs hover:border-[#FF6B35]/40 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#FFF5F0] text-[#FF6B35] flex items-center justify-center text-sm border border-[#FF6B35]/20">
                <MdCurrencyRupee />
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <FiArrowUpRight className="text-xs" /> {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="text-2xl font-black text-[#171B2D] font-display">
              {isLoadingData ? "…" : formatPrice(totalRevenue)}
            </div>
            <p className="text-[11px] font-medium text-[#737B8C] mt-0.5">Gross Revenue ({timeRange})</p>
          </div>

          {/* Card 2: Active Users */}
          {FEATURES.users && (
            <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs     rounded-2xl p-5 border border-[#E5E8EF] shadow-xs hover:border-[#111B3C]/40 transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <span className="w-9 h-9 rounded-xl bg-[#F6F8FC] text-[#111B3C] flex items-center justify-center text-sm border border-[#111B3C]/20">
                  <FiUsers />
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                  <FiArrowUpRight className="text-xs" /> Live
                </span>
              </div>
              <div className="text-2xl font-black text-[#171B2D] font-display">{users.length}</div>
              <p className="text-[11px] font-medium text-[#737B8C] mt-0.5">Registered Users</p>
            </div>
          )}

          {/* Card 3: Total Orders */}
          <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs     rounded-2xl p-5 border border-[#E5E8EF] shadow-xs hover:border-[#FF6B35]/40 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#FFF5F0] text-[#FF6B35] flex items-center justify-center text-sm border border-[#FF6B35]/20">
                <FiShoppingBag />
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <FiArrowUpRight className="text-xs" /> Live
              </span>
            </div>
            <div className="text-2xl font-black text-[#171B2D] font-display">{isLoadingData ? "…" : filteredOrders.length}</div>
            <p className="text-[11px] font-medium text-[#737B8C] mt-0.5">Orders ({timeRange})</p>
          </div>

          {/* Card 4: Category Taxonomies */}
          <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs     rounded-2xl p-5 border border-[#E5E8EF] shadow-xs hover:border-[#111B3C]/40 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#F6F8FC] text-[#111B3C] flex items-center justify-center text-sm border border-[#111B3C]/20">
                <FiLayers />
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <FiArrowUpRight className="text-xs" /> Active
              </span>
            </div>
            <div className="text-2xl font-black text-[#171B2D] font-display">{isLoadingData ? "…" : categories.length}</div>
            <p className="text-[11px] font-medium text-[#737B8C] mt-0.5">Total Categories</p>
          </div>

          {/* Card 5: Inventory Products */}
          <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs     rounded-2xl p-5 border border-[#E5E8EF] shadow-xs hover:border-[#FF6B35]/40 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#FFF5F0] text-[#FF6B35] flex items-center justify-center text-sm border border-[#FF6B35]/20">
                <FiPackage />
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#111B3C] bg-[#F6F8FC] border border-[#E5E8EF] px-1.5 py-0.5 rounded">
                Live
              </span>
            </div>
            <div className="text-2xl font-black text-[#171B2D] font-display">{isLoadingData ? "…" : products.length}</div>
            <p className="text-[11px] font-medium text-[#737B8C] mt-0.5">Catalog Products</p>
          </div>

          {/* Card 6: Connected Stores */}
          <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs     rounded-2xl p-5 border border-[#E5E8EF] shadow-xs hover:border-[#111B3C]/40 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#F6F8FC] text-[#111B3C] flex items-center justify-center text-sm border border-[#111B3C]/20">
                <MdStorefront />
              </span>
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-1.5 py-0.5 rounded ${
                  stores.length > 0 ? "text-emerald-600 bg-emerald-50" : "text-neutral-600 bg-neutral-100"
                }`}
              >
                {stores.length > 0 ? "Connected" : "Standby"}
              </span>
            </div>
            <div className="text-2xl font-black text-[#171B2D] font-display">{isLoadingData ? "…" : stores.length}</div>
            <p className="text-[11px] font-medium text-[#737B8C] mt-0.5">Connected Stores</p>
          </div>
        </div>

        {/* ── VISUAL ANALYTICS & REVENUE PROJECTIONS ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue Velocity Chart (2 Columns) */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E5E8EF] shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-bold text-[#111B3C] flex items-center gap-2">
                  <FiActivity className="text-sm text-[#FF6B35]" />
                  <span>Revenue & Orders</span>
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#FF6B35]" />
                  <span className="font-semibold text-[#111B3C]">Revenue (₹)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#111B3C]" />
                  <span className="font-semibold text-[#737B8C]">Orders Volume</span>
                </div>
              </div>
            </div>

            {/* Interactive Bar Chart Visualization */}
            <div className="h-64 flex items-end justify-between gap-3 pt-6 px-2 border-b border-[#E5E8EF]">
              {chartData.map((bar) => {
                const heightPercent = bar.revenue > 0 ? Math.max(8, Math.round((bar.revenue / maxRevenue) * 100)) : 4;
                const orderHeightPercent =
                  bar.orders > 0 ? Math.max(8, Math.round((bar.orders / maxOrdersInChart) * 100)) : 4;
                return (
                  <div key={bar.fullDate} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-[#111B3C] text-white text-[10px] py-1 px-2.5 rounded-lg font-bold shadow-lg pointer-events-none mb-1 text-center whitespace-nowrap z-10 border border-[#1E2B58]">
                      {formatPrice(bar.revenue)} • {bar.orders} order{bar.orders === 1 ? "" : "s"} ({bar.fullDate})
                    </div>

                    <div className="w-full flex items-end justify-center gap-1.5 h-full max-h-48">
                      {/* Revenue Bar */}
                      <div
                        className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 ${
                          bar.revenue > 0 ? "bg-[#FF6B35] group-hover:bg-[#E85A26]" : "bg-[#E5E8EF]/60"
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                      {/* Orders Bar */}
                      <div
                        className={`w-full max-w-[14px] rounded-t-lg transition-all duration-300 ${
                          bar.orders > 0 ? "bg-[#111B3C] group-hover:bg-[#1E2B58]" : "bg-[#F6F8FC]"
                        }`}
                        style={{ height: `${orderHeightPercent}%` }}
                      />
                    </div>

                    <span className="text-[11px] font-bold text-[#737B8C] mt-2 group-hover:text-[#111B3C]">
                      {bar.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#737B8C] mt-4 pt-2">
              <span>
                Peak Day:{" "}
                <strong className="text-[#111B3C]">
                  {peakDay && peakDay.revenue > 0
                    ? `${peakDay.day} (${formatPrice(peakDay.revenue)})`
                    : "No revenue recorded"}
                </strong>
              </span>
              <span>
                Average Daily Volume: <strong className="text-[#111B3C]">{avgOrders} Orders/day</strong>
              </span>
            </div>
          </div>

          {/* Category Revenue Distribution (1 Column) */}
          <div className="bg-white rounded-2xl p-6 border border-[#E5E8EF] shadow-xs flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-[#111B3C] flex items-center gap-2 mb-1">
                <FiLayers className="text-sm text-[#111B3C]" />
                <span>Products by Category</span>
              </h3>

              {categoryShare.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-xs text-[#737B8C]">
                  <div className="w-10 h-10 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-base text-[#737B8C] mb-2.5">
                    <FiLayers />
                  </div>
                  <p className="font-semibold text-[#171B2D]">No categories found</p>
                  <p className="text-[11px] text-[#737B8C] mt-0.5">Catalog products will appear here once added.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {categoryShare.map((cat) => (
                    <div key={cat.name}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-[#171B2D] truncate max-w-[180px]">{cat.name}</span>
                        <span className="font-medium text-[#737B8C]">
                          {cat.count} product{cat.count === 1 ? "" : "s"} ({cat.percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#F6F8FC] rounded-full overflow-hidden border border-[#E5E8EF]">
                        <div
                          className={`h-full ${cat.color} rounded-full transition-all duration-300`}
                          style={{ width: `${Math.max(4, cat.percent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#E5E8EF] mt-6 flex items-center justify-between text-xs">
              <span className="text-[#737B8C]">
                Total Categories: <strong className="text-[#111B3C]">{categories.length}</strong>
              </span>
              <Link href="/admin/categories" className="text-[#111B3C] font-bold hover:text-[#FF6B35] transition-colors whitespace-nowrap">
                Manage Categories →
              </Link>
            </div>
          </div>
        </div>

        {/* ── USERS & CUSTOMER ACTIVITY OVERVIEW ── */}
        {FEATURES.users && (
          <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E8EF]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B35]" />
                  <h3 className="text-base font-bold text-[#111B3C]">
                    User &amp; Customer Management Overview
                  </h3>
                </div>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Inspect registered customer accounts, roles, and verified order counts.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Search user */}
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#737B8C]" />
                  <input
                    type="text"
                    placeholder="Filter users by name or email..."
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                    className="pl-8 pr-3 py-1.5 text-xs bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl focus:outline-none focus:border-[#111B3C] focus:bg-white transition-all w-56 sm:w-64 text-[#111B3C]"
                  />
                </div>

                <Link
                  href="/admin/users"
                  className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer px-3.5 py-1.5 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  View All Users ({users.length})
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto scroll-smooth">
              {filteredUsers.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-xs text-[#737B8C]">
                  <div className="w-10 h-10 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-base text-[#737B8C] mb-2.5">
                    <FiUsers />
                  </div>
                  <p className="font-semibold text-[#171B2D]">No users found</p>
                  <p className="text-[11px] text-[#737B8C] mt-0.5">Registered accounts will appear here.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F6F8FC] border-b border-[#E5E8EF] text-[11px] font-bold uppercase tracking-wider text-[#737B8C]">
                      <th className="py-3 px-4">User Profile</th>
                      <th className="py-3 px-4">Email Address</th>
                      <th className="py-3 px-4">System Role</th>
                      <th className="py-3 px-4">Orders Placed</th>
                      <th className="py-3 px-4">Member Since</th>
                      <th className="py-3 px-4 text-right">Account Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8EF] text-xs">
                    {filteredUsers.map((user, uidx) => {
                      const userOrderCount = orders.filter(
                        (o) => o.email === user.email || (user.id && o.userId === user.id)
                      ).length;

                      const displayName =
                        user.name ||
                        [user.firstName, user.lastName].filter(Boolean).join(" ") ||
                        user.username ||
                        user.email?.split("@")[0] ||
                        "Customer Account";

                      const initial = displayName.charAt(0).toUpperCase();

                      return (
                        <tr key={user.id || uidx} className="hover:bg-[#F6F8FC] transition-colors duration-150">
                          {/* User profile */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#111B3C] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-2xs">
                                {initial}
                              </div>
                              <div>
                                <p className="font-bold text-[#171B2D]">{displayName}</p>
                                <p className="text-[10px] text-[#737B8C] font-mono">{user.id || user.userLoginId || `USR-${uidx + 1}`}</p>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="py-3.5 px-4 font-mono text-xs text-[#171B2D]">
                            {user.email || user.userLoginId || "N/A"}
                          </td>

                          {/* Role */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                user.role === "admin"
                                  ? "bg-[#111B3C] text-white"
                                  : user.role === "merchant"
                                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                                  : "bg-[#F6F8FC] text-[#111B3C] border border-[#E5E8EF]"
                              }`}
                            >
                              {user.role === "admin" && <FiShield className="text-[10px] text-[#FF6B35]" />}
                              {user.role || "user"}
                            </span>
                          </td>

                          {/* Orders count */}
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-[#171B2D]">{userOrderCount}</span> order{userOrderCount === 1 ? "" : "s"}
                          </td>

                          {/* Created at */}
                          <td className="py-3.5 px-4 text-[#737B8C]">
                            {user.createdAt ? (
                              new Date(user.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            ) : (
                              "Active"
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4 text-right">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <FiCheckCircle className="text-[10px]" /> Active
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ── RECENT ORDERS & TOP PRODUCTS (2 EQUAL COLUMNS) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Orders Stream */}
          <div className="bg-white rounded-2xl p-6 border border-[#E5E8EF] shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E8EF]">
              <div>
                <h3 className="text-base font-bold text-[#111B3C] flex items-center gap-2">
                  <FiShoppingBag className="text-sm text-[#FF6B35]" />
                  <span>Recent Customer Orders</span>
                </h3>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Latest fulfillment updates across all storefront regions.
                </p>
              </div>
              <Link href="/admin/orders" className="text-xs font-bold text-[#111B3C] hover:text-[#FF6B35] transition-colors whitespace-nowrap">
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-xs text-[#737B8C]">
                  <div className="w-10 h-10 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-base text-[#737B8C] mb-2.5">
                    <FiShoppingBag />
                  </div>
                  <p className="font-semibold text-[#171B2D]">No orders recorded yet</p>
                  <p className="text-[11px] text-[#737B8C] mt-0.5">Customer transactions will appear here.</p>
                </div>
              ) : (
                orders.slice(0, 5).map((order, oidx) => {
                  const customerFullName =
                    [order.name, order.lastname].filter(Boolean).join(" ") ||
                    order.customerName ||
                    order.email ||
                    "Customer Order";

                  const orderAmount =
                    typeof order.total === "number"
                      ? order.total
                      : Number(order.total || order.orderTotal || 0);

                  return (
                    <Link
                      key={order.id || oidx}
                      href={`/admin/orders/${order.id}`}
                      className="p-3.5 rounded-xl border border-[#E5E8EF] hover:border-[#111B3C]/40 bg-[#F6F8FC]/50 hover:bg-white transition-all flex items-center justify-between gap-3 group shadow-2xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#111B3C] group-hover:underline">
                            {order.id || `ORD-${oidx + 1}`}
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              order.status === "Delivered" || order.status === "Completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : order.status === "Shipped"
                                ? "bg-slate-100 text-slate-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {order.status || "Processing"}
                          </span>
                        </div>
                        <p className="text-xs text-[#171B2D] font-semibold truncate mt-0.5">
                          {customerFullName}
                        </p>
                        <p className="text-[10px] text-[#737B8C]">
                          {order.paymentMethod || "Direct Checkout"} • {order.products?.length || 1} item{order.products?.length === 1 ? "" : "s"}
                        </p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="text-sm font-black text-[#171B2D] font-display block">
                          {formatPrice(orderAmount)}
                        </span>
                        <span className="text-[10px] text-[#737B8C]">
                          {order.dateTime
                            ? new Date(order.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                            : "Recent"}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Top Selling Flagship Products */}
          <div className="bg-white rounded-2xl p-6 border border-[#E5E8EF] shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E8EF]">
              <div>
                <h3 className="text-base font-bold text-[#111B3C] flex items-center gap-2">
                  <FiPackage className="text-sm text-[#111B3C]" />
                  <span>Top Performing Products</span>
                </h3>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Your best-selling products.
                </p>
              </div>
              <Link href="/admin/products" className="text-xs font-bold text-[#111B3C] hover:text-[#FF6B35] transition-colors whitespace-nowrap">
                Manage Catalog →
              </Link>
            </div>

            <div className="space-y-3">
              {products.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-xs text-[#737B8C]">
                  <div className="w-10 h-10 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-base text-[#737B8C] mb-2.5">
                    <FiPackage />
                  </div>
                  <p className="font-semibold text-[#171B2D]">No products in catalog yet</p>
                  <p className="text-[11px] text-[#737B8C] mt-0.5">Add your first product to see performance metrics.</p>
                </div>
              ) : (
                products.slice(0, 5).map((product, idx) => {
                  const productPrice =
                    typeof product.price === "number"
                      ? product.price
                      : Number(product.price || 0);

                  const categoryLabel = product.category?.name || product.categoryName || product.manufacturer || "Product";

                  return (
                    <div
                      key={product.id || idx}
                      className="p-3.5 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC]/50 flex items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E8EF] p-1 flex items-center justify-center flex-shrink-0">
                          {product.mainImage && !product.mainImage.includes("product_placeholder.jpg") ? (
                            <Image
                              src={
                                product.mainImage.startsWith("http") || product.mainImage.startsWith("/")
                                    ? product.mainImage
                                  : `/${product.mainImage}`
                              }
                              alt={product.title || "Product"}
                              width={36}
                              height={36}
                              unoptimized
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <FiPackage className="text-base text-[#737B8C]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-[#171B2D] truncate">
                            {product.title || product.productName || "Product"}
                          </h4>
                          <p className="text-[10px] text-[#737B8C]">
                            {categoryLabel} • {product.sku ? `SKU: ${product.sku}` : `ID: ${product.id?.slice(0, 8)}`}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="text-xs font-black text-[#171B2D] font-display block">
                          {formatPrice(productPrice)}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            product.inStock
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {product.inStock ? "In Stock" : "Restocking"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
          </>
        )}

      </div>
    </div>
  );
}
