"use client";

import React from "react";
import {
  FiGlobe,
  FiPackage,
  FiRefreshCw,
  FiShoppingBag,
  FiUsers,
  FiShield,
  FiLayout,
  FiCpu,
  FiBarChart2,
  FiGrid,
  FiArrowRight,
} from "react-icons/fi";
import { motion } from "framer-motion";
import { fadeInUp, defaultViewport } from "./animations";

export default function FeaturesSection() {
  const platformFeatures = [
    {
      icon: FiGlobe,
      title: "Multi-Store Management",
      desc: "Spin up, deploy, and govern unlimited unique seller storefronts from a unified executive cockpit.",
      badge: "Core Engine",
      color: "#FF6B35",
    },
    {
      icon: FiPackage,
      title: "Product Management",
      desc: "Manage titles, pricing, variants, rich descriptions, and multi-image galleries with bulk CSV operations.",
      badge: "Rich Catalog",
      color: "#7957FF",
    },
    {
      icon: FiRefreshCw,
      title: "Inventory Synchronization",
      desc: "Real-time bi-directional stock level adjustments matching physical warehouse and online channels.",
      badge: "Zero Stockouts",
      color: "#10B981",
    },
    {
      icon: FiShoppingBag,
      title: "Order Management",
      desc: "Streamlined order routing, fulfillment workflows, and instant status updates for customers and admins.",
      badge: "Instant Sync",
      color: "#3B82F6",
    },
    {
      icon: FiUsers,
      title: "Seller Management",
      desc: "Isolate tenant access with strict role permissions, audit trails, and dedicated merchant portals.",
      badge: "Security",
      color: "#F59E0B",
    },
    {
      icon: FiShield,
      title: "Customer Management",
      desc: "Unified customer intelligence, purchase histories, and lifetime value tracking across all storefronts.",
      badge: "CRM Ready",
      color: "#8B5CF6",
    },
    {
      icon: FiLayout,
      title: "Store Customization",
      desc: "Dynamic color palettes, custom logos, header structures, and responsive promotional hero banners.",
      badge: "White-Label",
      color: "#EC4899",
    },
    {
      icon: FiCpu,
      title: "Zoho Commerce Integration",
      desc: "Official enterprise connection to Zoho Inventory, Zoho Books, Zoho CRM, and Zoho Analytics.",
      badge: "Native API",
      color: "#FF6B35",
    },
    {
      icon: FiBarChart2,
      title: "Analytics & Reporting",
      desc: "Comprehensive transaction velocity, sales performance curves, and instant CSV fiscal downloads.",
      badge: "Real-Time BI",
      color: "#059669",
    },
  ];

  return (
    <section id="features" className="py-24 lg:py-32 bg-[#F6F8FC] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
            <FiGrid className="text-[#FF6B35]" />
            <span>Full Capabilities Grid</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            Engineered for Modern Enterprise Scale
          </h2>
          <p className="text-base text-[#737B8C]">
            Nine core building blocks designed to handle high transaction volumes, multi-merchant routing,
            and seamless cloud synchronization.
          </p>
        </motion.div>

        {/* 9 Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platformFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            const flickerBorderClass =
              idx % 2 === 0 ? "saas-flicker-border-orange" : "saas-flicker-border-purple";
            const delayClass = `delay-stagger-${(idx % 6) + 1}`;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-7 shadow-2xs group flex flex-col justify-between saas-flicker-card ${flickerBorderClass} ${delayClass}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-lg text-white font-bold transition-transform group-hover:scale-105"
                      style={{ backgroundColor: feat.color }}
                    >
                      <Icon />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] text-[#737B8C]">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#111B3C] mb-2">{feat.title}</h3>
                  <p className="text-xs sm:text-sm text-[#737B8C] leading-relaxed">{feat.desc}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E5E8EF] flex items-center justify-between text-xs font-semibold text-[#111B3C]">
                  <span className="group-hover:text-[#FF6B35] transition-colors">Included in all plans</span>
                  <FiArrowRight className="w-3.5 h-3.5 text-[#737B8C] group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

