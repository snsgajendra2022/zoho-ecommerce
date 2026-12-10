"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdOutlineDashboard,
} from "react-icons/md";
import {
  FiTrendingUp,
  FiShoppingBag,
  FiPackage,
  FiCheckCircle,
  FiGlobe,
  FiExternalLink,
  FiBarChart2,
} from "react-icons/fi";
import {
  fadeInUp,
  tabContentVariants,
  defaultViewport,
} from "./animations";

type TabKey = "overview" | "products" | "orders";

export default function DashboardSection() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  const revenueBars = [45, 60, 52, 78, 65, 88, 92, 70, 85, 96, 110, 124, 118, 135];

  return (
    <section id="dashboard" className="py-24 lg:py-32 bg-[#F6F8FC] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-12 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E8EF] text-xs font-bold text-[#111B3C] shadow-2xs">
            <MdOutlineDashboard className="text-[#FF6B35]" />
            <span>Real-Time Operator Interface</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            The Centralized Control Cockpit
          </h2>
          <p className="text-base text-[#737B8C] leading-relaxed">
            Switch through live interactive tabs to experience the exact administrative interfaces used to
            govern multi-store catalogs, track fulfillment, and analyze revenue velocity.
          </p>
        </motion.div>

        {/* 2D Interactive Tabs Selector */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-2xl bg-white border border-[#E5E8EF] shadow-2xs gap-1">
            {[
              { key: "overview" as TabKey, label: "1. Overview & Metrics" },
              { key: "products" as TabKey, label: "2. Products & Inventory" },
              { key: "orders" as TabKey, label: "3. Orders & Fulfillment" },
            ].map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    isActive ? "text-white" : "text-[#737B8C] hover:text-[#111B3C]"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeDashboardTab"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="absolute inset-0 bg-[#111B3C] rounded-xl shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SaaS Dashboard Container */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="bg-white rounded-3xl border border-[#E5E8EF] p-6 lg:p-10 shadow-sm max-w-5xl mx-auto saas-flicker-card saas-flicker-border-purple saas-periodic-sweep"
        >
          {/* Top Window Chrome & Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-6 border-b border-[#E5E8EF]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#E5E8EF] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#E5E8EF] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#E5E8EF] inline-block" />
              </div>
              <div className="h-4 w-px bg-[#E5E8EF] mx-1" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block">
                  Administrator Cockpit
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#111B3C]">
                  Zoho Multi-Commerce Hub
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Connected to Zoho Commerce
              </span>
            </div>
          </div>

          {/* Dynamic Tab Panes with 2D AnimatePresence */}
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-6"
              >
                {/* 4 Metric KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] saas-flicker-card saas-flicker-border-orange delay-stagger-1">
                    <span className="text-[11px] text-[#737B8C] font-semibold block">Total Sales</span>
                    <span className="text-2xl font-black text-[#111B3C] font-display block mt-1">
                      $142,500
                    </span>
                    <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                      +14.2% vs last month
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] saas-flicker-card saas-flicker-border-purple delay-stagger-2">
                    <span className="text-[11px] text-[#737B8C] font-semibold block">Orders Today</span>
                    <span className="text-2xl font-black text-[#111B3C] font-display block mt-1">
                      68
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold block mt-1">
                      8 in packaging queue
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] saas-flicker-card saas-flicker-border-orange delay-stagger-3">
                    <span className="text-[11px] text-[#737B8C] font-semibold block">Active SKUs</span>
                    <span className="text-2xl font-black text-[#111B3C] font-display block mt-1">
                      840
                    </span>
                    <span className="text-[10px] text-[#7957FF] font-bold block mt-1">
                      100% Synced with Zoho
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] saas-flicker-card saas-flicker-border-purple delay-stagger-4">
                    <span className="text-[11px] text-[#737B8C] font-semibold block">Connected Stores</span>
                    <span className="text-2xl font-black text-[#FF6B35] font-display block mt-1">
                      8 Stores
                    </span>
                    <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                      All Systems Operational
                    </span>
                  </div>
                </div>

                {/* 30-Day Revenue Trend Bar Chart */}
                <div className="p-5 rounded-2xl border border-[#E5E8EF] bg-white saas-flicker-card saas-flicker-border-orange delay-stagger-3">
                  <div className="flex items-center justify-between mb-4 text-xs font-bold text-[#111B3C]">
                    <span className="flex items-center gap-2">
                      <FiBarChart2 className="text-[#FF6B35]" />
                      30-Day Cross-Store Revenue Velocity
                    </span>
                    <span className="text-[10px] text-[#737B8C] font-mono bg-[#F6F8FC] px-2 py-0.5 rounded border border-[#E5E8EF]">
                      Zoho Analytics Live API
                    </span>
                  </div>

                  <div className="h-36 w-full flex items-end gap-2 pt-4 px-2">
                    {revenueBars.map((val, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(val / 140) * 100}%` }}
                          transition={{ duration: 0.5, delay: i * 0.03, ease: "easeOut" }}
                          className="w-full rounded-t bg-[#FF6B35] group-hover:bg-[#111B3C] transition-colors"
                        />
                        <div className="opacity-0 group-hover:opacity-100 absolute -top-7 bg-[#111B3C] text-white text-[9px] font-bold px-1.5 py-0.5 rounded pointer-events-none transition-opacity whitespace-nowrap">
                          ${val}k
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-[#737B8C] pt-3 mt-2 border-t border-[#E5E8EF]">
                    <span>Day 1</span>
                    <span>Day 15</span>
                    <span>Day 30 (Today)</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "products" && (
              <motion.div
                key="products"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-4"
              >
                <div className="flex items-center justify-between text-xs pb-1">
                  <span className="font-bold text-[#111B3C]">Central Catalog Roster (840 Total SKUs)</span>
                  <span className="text-[10px] text-[#7957FF] font-semibold bg-[#7957FF]/10 px-2.5 py-1 rounded-full">
                    Bulk CSV & Zoho Auto-Sync Enabled
                  </span>
                </div>

                <div className="divide-y divide-[#E5E8EF] border border-[#E5E8EF] rounded-2xl overflow-hidden text-xs">
                  <div className="p-3.5 bg-[#F6F8FC] grid grid-cols-12 font-bold text-[#737B8C]">
                    <span className="col-span-5">Product Details</span>
                    <span className="col-span-3">SKU / Category</span>
                    <span className="col-span-2">Price</span>
                    <span className="col-span-2 text-right">Inventory</span>
                  </div>

                  <div className="p-3.5 grid grid-cols-12 items-center bg-white hover:bg-[#F6F8FC]/50 transition-colors">
                    <div className="col-span-5 font-bold text-[#111B3C] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Apex Pro 8K Mechanical Keyboard
                    </div>
                    <span className="col-span-3 text-[#737B8C] font-mono">APX-8K-01 • Gaming</span>
                    <span className="col-span-2 font-bold text-[#111B3C]">$189.00</span>
                    <div className="col-span-2 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        124 in stock
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 grid grid-cols-12 items-center bg-white hover:bg-[#F6F8FC]/50 transition-colors">
                    <div className="col-span-5 font-bold text-[#111B3C] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Royal Banarasi Silk Saree (Crimson)
                    </div>
                    <span className="col-span-3 text-[#737B8C] font-mono">GAJ-SAR-89 • Couture</span>
                    <span className="col-span-2 font-bold text-[#111B3C]">₹5,200</span>
                    <div className="col-span-2 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        48 in stock
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 grid grid-cols-12 items-center bg-white hover:bg-[#F6F8FC]/50 transition-colors">
                    <div className="col-span-5 font-bold text-[#111B3C] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Nordic Solid Oak Dining Armchair
                    </div>
                    <span className="col-span-3 text-[#737B8C] font-mono">VAN-CH-04 • Furniture</span>
                    <span className="col-span-2 font-bold text-[#111B3C]">$240.00</span>
                    <div className="col-span-2 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        12 low stock
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "orders" && (
              <motion.div
                key="orders"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-4"
              >
                <div className="flex items-center justify-between text-xs pb-1">
                  <span className="font-bold text-[#111B3C]">Recent Multi-Store Order Stream</span>
                  <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Live Webhook Connected
                  </span>
                </div>

                <div className="divide-y divide-[#E5E8EF] border border-[#E5E8EF] rounded-2xl overflow-hidden text-xs">
                  <div className="p-3.5 bg-[#F6F8FC] grid grid-cols-12 font-bold text-[#737B8C]">
                    <span className="col-span-2">Order #</span>
                    <span className="col-span-3">Customer</span>
                    <span className="col-span-3">Assigned Store</span>
                    <span className="col-span-2">Total</span>
                    <span className="col-span-2 text-right">Fulfillment</span>
                  </div>

                  <div className="p-3.5 grid grid-cols-12 items-center bg-white hover:bg-[#F6F8FC]/50 transition-colors">
                    <span className="col-span-2 font-mono font-bold text-[#FF6B35]">#ORD-9024</span>
                    <span className="col-span-3 font-semibold text-[#111B3C]">Rajesh Sharma</span>
                    <span className="col-span-3 text-[#737B8C]">Gajendra Fashion</span>
                    <span className="col-span-2 font-bold text-[#111B3C]">₹5,200</span>
                    <div className="col-span-2 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Delivered
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 grid grid-cols-12 items-center bg-white hover:bg-[#F6F8FC]/50 transition-colors">
                    <span className="col-span-2 font-mono font-bold text-[#FF6B35]">#ORD-9023</span>
                    <span className="col-span-3 font-semibold text-[#111B3C]">Sarah Jenkins</span>
                    <span className="col-span-3 text-[#737B8C]">Apex Peripherals</span>
                    <span className="col-span-2 font-bold text-[#111B3C]">$189.00</span>
                    <div className="col-span-2 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                        Dispatched
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 grid grid-cols-12 items-center bg-white hover:bg-[#F6F8FC]/50 transition-colors">
                    <span className="col-span-2 font-mono font-bold text-[#FF6B35]">#ORD-9022</span>
                    <span className="col-span-3 font-semibold text-[#111B3C]">Liam O&apos;Connor</span>
                    <span className="col-span-3 text-[#737B8C]">Vanguard Living</span>
                    <span className="col-span-2 font-bold text-[#111B3C]">$480.00</span>
                    <div className="col-span-2 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Processing
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

