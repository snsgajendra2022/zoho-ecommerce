"use client";

import React from "react";
import { FiCpu, FiRefreshCw } from "react-icons/fi";
import { MdCurrencyRupee } from "react-icons/md";
import { MdOutlineDashboard, MdStorefront } from "react-icons/md";
import { motion } from "framer-motion";
import { fadeInUp, defaultViewport } from "./animations";

export default function ZohoSection() {
  const pillars = [
    {
      num: 1,
      title: "Centralized Management",
      desc: "Oversee inventory, pricing changes, seller onboarding, and cross-channel sales from a single master cockpit.",
      color: "#111B3C",
      borderHover: "hover:border-[#111B3C]",
    },
    {
      num: 2,
      title: "Multi-Store Management",
      desc: "Deploy distinct storefronts with tailored brand domains, bespoke palettes, unique banners, and isolated catalogs.",
      color: "#FF6B35",
      borderHover: "hover:border-[#FF6B35]",
    },
    {
      num: 3,
      title: "Inventory Synchronization",
      desc: "Bi-directional inventory updates avoid overselling and sync quantities to your physical warehouse in seconds.",
      color: "#7957FF",
      borderHover: "hover:border-[#7957FF]",
    },
    {
      num: 4,
      title: "Simplified Order Processing",
      desc: "Automatic GST tax invoicing, live fulfillment status updates, and direct accounting ledger entries via Zoho Books.",
      color: "#10B981",
      borderHover: "hover:border-[#10B981]",
    },
  ];

  return (
    <section id="zoho-commerce" className="py-24 lg:py-32 bg-[#F6F8FC] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: 4 Major Benefits */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            variants={fadeInUp}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
              <FiCpu className="text-[#FF6B35]" />
              <span>The Zoho Commerce Engine</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight leading-tight">
              Enterprise Commerce Power, <br />
              <span className="text-[#FF6B35]">Multi-Store Simplicity.</span>
            </h2>

            <p className="text-base text-[#737B8C] leading-relaxed">
              Zoho Commerce is a globally recognized platform for catalog management, transaction
              accounting, and inventory fulfillment. Our architecture turns Zoho into a high-performance
              multi-tenant SaaS engine for modern brands and seller networks.
            </p>

            {/* 4 Pillars List */}
            <div className="space-y-3.5 pt-2">
              {pillars.map((pillar, idx) => {
                const borderClass = idx % 2 === 0 ? "saas-flicker-border-purple" : "saas-flicker-border-orange";
                const delayClass = `delay-stagger-${idx + 1}`;
                return (
                  <motion.div
                    key={pillar.num}
                    variants={fadeInUp}
                    custom={idx}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className={`p-4 rounded-xl bg-white border border-[#E5E8EF] shadow-2xs ${pillar.borderHover} flex items-start gap-3.5 saas-flicker-card ${borderClass} ${delayClass}`}
                  >
                    <div
                      className="w-9 h-9 rounded-lg text-white flex items-center justify-center flex-shrink-0 font-bold text-xs"
                      style={{ backgroundColor: pillar.color }}
                    >
                      {pillar.num}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#111B3C]">{pillar.title}</h3>
                      <p className="text-xs text-[#737B8C] mt-0.5 leading-relaxed">{pillar.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Clean 2D Visual Topology Diagram */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-sm saas-flicker-card saas-flicker-border-purple saas-periodic-sweep"
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E8EF]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#111B3C]" />
                <span className="text-xs font-bold text-[#111B3C] uppercase tracking-wider">
                  Ecosystem Topology
                </span>
              </div>
              <span className="text-xs font-mono text-[#737B8C]">Official REST APIs</span>
            </div>

            {/* Topology Blocks */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#111B3C] text-white flex items-center justify-between saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark delay-stagger-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-lg">
                    <MdOutlineDashboard />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Multi-Commerce Admin Controller</h4>
                    <p className="text-[10px] text-white/60">Stores • Catalog • Theme Studio • Orders</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF6B35]">Master</span>
              </div>

              {/* Connecting Line with pulse */}
              <div className="flex justify-center my-1">
                <div className="w-0.5 h-6 bg-[#E5E8EF] relative">
                  <span className="w-2 h-2 rounded-full bg-[#7957FF] absolute -left-[3px] top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] saas-flicker-card saas-flicker-border-purple delay-stagger-2">
                  <div className="flex items-center gap-2 mb-1">
                    <FiRefreshCw className="text-[#7957FF]" />
                    <span className="text-xs font-bold text-[#111B3C]">Zoho Inventory</span>
                  </div>
                  <p className="text-[10px] text-[#737B8C]">Real-time stock ledger & reorder limits</p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] saas-flicker-card saas-flicker-border-orange delay-stagger-3">
                  <div className="flex items-center gap-2 mb-1">
                    <MdCurrencyRupee className="text-emerald-600" />
                    <span className="text-xs font-bold text-[#111B3C]">Zoho Books</span>
                  </div>
                  <p className="text-[10px] text-[#737B8C]">Automated GST invoices & payments</p>
                </div>
              </div>

              {/* Connecting Line */}
              <div className="flex justify-center my-1">
                <div className="w-0.5 h-6 bg-[#E5E8EF] relative">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B35] absolute -left-[3px] top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E5E8EF] bg-[#EEF1F7] text-[#111B3C] flex items-center justify-between saas-flicker-card saas-flicker-border-orange delay-stagger-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E8EF] flex items-center justify-center text-lg text-[#FF6B35]">
                    <MdStorefront />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Live Distributed Storefronts</h4>
                    <p className="text-[10px] text-[#737B8C]">Independent domains, distinct themes, isolated catalogs</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Live
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

