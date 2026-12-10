"use client";

import React from "react";
import { motion } from "framer-motion";
import { FiCheck, FiX, FiCheckCircle } from "react-icons/fi";
import { fadeInUp, defaultViewport } from "./animations";

export default function ComparisonSection() {
  const comparisonRows = [
    {
      feature: "Multiple Store Management",
      detail: "Independent domains and distinct merchant accounts",
      traditional: "Separate Logins & Subscriptions",
      platform: "One Unified Cockpit",
    },
    {
      feature: "Product Synchronization",
      detail: "Updating price and variant across multiple channels",
      traditional: "Manual Copy-Paste",
      platform: "Automated API Sync",
    },
    {
      feature: "Inventory Management",
      detail: "Warehouse allocation and stock deduction",
      traditional: "Risk of Overselling",
      platform: "Zoho Inventory Sync",
    },
    {
      feature: "Order Tracking & Invoicing",
      detail: "Fulfillment statuses and tax compliance",
      traditional: "Fragmented Tools",
      platform: "Zoho Books Ledgers",
    },
    {
      feature: "Centralized Analytics",
      detail: "Cross-store performance curves and exports",
      traditional: "Manual Spreadsheets",
      platform: "Real-Time BI & CSV",
    },
    {
      feature: "Storefront Customization",
      detail: "Color palettes, headers, typography and banners",
      traditional: "Requires Developers",
      platform: "Built-in Customizer",
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-[#F6F8FC] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
            <FiCheck className="text-[#10B981]" />
            <span>Architectural Advantage</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            Traditional Stores vs Our Multi-Commerce Platform
          </h2>
          <p className="text-base text-[#737B8C] leading-relaxed">
            See how centralized multi-tenant architecture eliminates duplicate maintenance, manual catalog errors,
            and fragmented plugin subscriptions.
          </p>
        </motion.div>

        {/* Comparison Table */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="bg-white rounded-3xl border border-[#E5E8EF] shadow-sm overflow-hidden max-w-4xl mx-auto"
        >
          {/* Header Row */}
          <div className="grid grid-cols-12 p-4 sm:p-5 bg-[#111B3C] text-white text-xs sm:text-sm font-bold">
            <div className="col-span-6">Capability & Dimension</div>
            <div className="col-span-3 text-center text-white/60">Traditional Setup</div>
            <div className="col-span-3 text-center text-[#FF6B35]">Our Multi-Commerce</div>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-[#E5E8EF] text-xs sm:text-sm">
            {comparisonRows.map((row, idx) => {
              const isEven = idx % 2 === 1;
              return (
                <div
                  key={idx}
                  className={`grid grid-cols-12 p-4 sm:p-5 items-center transition-colors hover:bg-slate-50/80 ${
                    isEven ? "bg-[#F6F8FC]/50" : "bg-white"
                  }`}
                >
                  <div className="col-span-6 font-semibold text-[#111B3C]">
                    {row.feature}
                    <span className="block text-[11px] text-[#737B8C] font-normal mt-0.5">
                      {row.detail}
                    </span>
                  </div>
                  <div className="col-span-3 text-center text-[#737B8C] font-medium text-xs">
                    {row.traditional}
                  </div>
                  <div className="col-span-3 text-center font-bold text-[#111B3C] flex items-center justify-center gap-1.5 text-xs sm:text-sm">
                    <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                    <span>{row.platform}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

