"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  FiRefreshCw,
  FiGlobe,
  FiCpu,
  FiServer,
  FiPackage,
  FiShoppingBag,
  FiArrowRight,
  FiCheck,
} from "react-icons/fi";
import {
  fadeInUp,
  staggerContainer,
  defaultViewport,
} from "./animations";

export default function IntegrationSection() {
  const syncStreams = [
    {
      icon: FiPackage,
      color: "#FF6B35",
      title: "Product Synchronization",
      desc: "Titles, descriptions, pricing tiers, and gallery assets update in real-time across all active storefronts.",
      badge: "Instant API Push",
    },
    {
      icon: FiRefreshCw,
      color: "#7957FF",
      title: "Inventory Synchronization",
      desc: "Stock deductions and warehouse adjustments are reflected immediately to eliminate overselling.",
      badge: "Zero Stockouts",
    },
    {
      icon: FiShoppingBag,
      color: "#10B981",
      title: "Order Synchronization",
      desc: "Completed orders flow directly into Zoho Books for automated tax invoicing and Zoho Inventory fulfillment.",
      badge: "Automated GST Invoicing",
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-[#FFFFFF] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF1F7] border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
            <FiRefreshCw className="text-[#7957FF]" />
            <span>Bi-Directional Cloud Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            Everything Connected. Everything in Sync.
          </h2>
          <p className="text-base text-[#737B8C] leading-relaxed">
            Automatic data pipelines synchronize transactions between your individual storefronts, our high-velocity
            routing engine, and official Zoho Cloud APIs.
          </p>
        </motion.div>

        {/* 2D Workflow Topology Diagram */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="bg-[#F6F8FC] rounded-3xl border border-[#E5E8EF] p-8 lg:p-12 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center relative">
            {/* Box 1: Storefronts */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-7 rounded-2xl bg-white border border-[#E5E8EF] shadow-2xs relative z-10 saas-flicker-card saas-flicker-border-purple delay-stagger-1"
            >
              <div className="w-12 h-12 rounded-xl bg-[#111B3C] text-white flex items-center justify-center text-xl mx-auto mb-4">
                <FiGlobe />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">
                Client Layer
              </span>
              <h3 className="text-base font-bold text-[#111B3C]">Your Storefronts</h3>
              <p className="text-xs text-[#737B8C] mt-2 leading-relaxed">
                Customer cart checkouts, variant browsing, localized currencies, and branded shopping flows.
              </p>
            </motion.div>

            {/* Box 2: Central Sync Engine */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-7 rounded-2xl bg-[#111B3C] text-white shadow-md relative z-10 overflow-hidden border border-white/10 saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark delay-stagger-2"
            >
              <div className="w-12 h-12 rounded-xl bg-[#FF6B35] text-white flex items-center justify-center text-xl mx-auto mb-4 shadow-sm">
                <FiCpu />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B35] block mb-1">
                Central Orchestrator
              </span>
              <h3 className="text-base font-bold text-white">SaaS Sync Engine</h3>
              <p className="text-xs text-white/70 mt-2 leading-relaxed">
                Validation, webhook routing, rate-limiting, tenant isolation, and bi-directional event stream.
              </p>
            </motion.div>

            {/* Box 3: Zoho Cloud */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-7 rounded-2xl bg-white border border-[#E5E8EF] shadow-2xs relative z-10 saas-flicker-card saas-flicker-border-purple delay-stagger-3"
            >
              <div className="w-12 h-12 rounded-xl bg-[#7957FF] text-white flex items-center justify-center text-xl mx-auto mb-4 shadow-sm">
                <FiServer />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">
                Enterprise Cloud
              </span>
              <h3 className="text-base font-bold text-[#111B3C]">Zoho Commerce Cloud</h3>
              <p className="text-xs text-[#737B8C] mt-2 leading-relaxed">
                Zoho Inventory ledger, Zoho Books accounting, CRM customer records, and tax invoices.
              </p>
            </motion.div>
          </div>

          {/* 3 Synchronization Streams */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="mt-8 pt-8 border-t border-[#E5E8EF] grid grid-cols-1 sm:grid-cols-3 gap-5"
          >
            {syncStreams.map((stream, idx) => {
              const Icon = stream.icon;
              const delayClass = `delay-stagger-${idx + 4}`;
              return (
                <motion.div
                  key={idx}
                  variants={fadeInUp}
                  className={`p-5 rounded-2xl bg-white border border-[#E5E8EF] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between saas-flicker-card saas-flicker-border-orange ${delayClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white"
                        style={{ backgroundColor: stream.color }}
                      >
                        <Icon />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] text-[#737B8C]">
                        {stream.badge}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#111B3C] mb-1">
                      {stream.title}
                    </h4>
                    <p className="text-xs text-[#737B8C] leading-relaxed">
                      {stream.desc}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-[#E5E8EF] flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
                    <FiCheck className="w-3.5 h-3.5" />
                    <span>Real-time webhook enabled</span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

