"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiCheck, FiCreditCard, FiArrowRight } from "react-icons/fi";
import {
  fadeInUp,
  staggerContainer,
  defaultViewport,
} from "./animations";

export default function PricingSection() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");

  return (
    <section id="pricing" className="py-24 lg:py-32 bg-[#FFFFFF] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-12 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF1F7] border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
            <FiCreditCard className="text-[#FF6B35]" />
            <span>Transparent SaaS Plans</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            Scale Your Multi-Store Operations
          </h2>
          <p className="text-base text-[#737B8C] leading-relaxed">
            Predictable pricing designed for single-merchant expansions or enterprise retailer networks.
            No hidden transaction penalties.
          </p>
        </motion.div>

        {/* 2D Billing Frequency Toggle with Sliding Pill */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex items-center p-1.5 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] shadow-2xs">
            <button
              type="button"
              onClick={() => setBillingPeriod("monthly")}
              className={`relative px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                billingPeriod === "monthly" ? "text-[#111B3C]" : "text-[#737B8C] hover:text-[#111B3C]"
              }`}
            >
              {billingPeriod === "monthly" && (
                <motion.div
                  layoutId="pricingPeriodToggle"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 bg-white rounded-xl shadow-xs border border-[#E5E8EF]"
                />
              )}
              <span className="relative z-10">Monthly Billing</span>
            </button>

            <button
              type="button"
              onClick={() => setBillingPeriod("yearly")}
              className={`relative px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-2 ${
                billingPeriod === "yearly" ? "text-[#111B3C]" : "text-[#737B8C] hover:text-[#111B3C]"
              }`}
            >
              {billingPeriod === "yearly" && (
                <motion.div
                  layoutId="pricingPeriodToggle"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 bg-white rounded-xl shadow-xs border border-[#E5E8EF]"
                />
              )}
              <span className="relative z-10">Annual Billing</span>
              <span className="relative z-10 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* 3 Pricing Cards Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch"
        >
          {/* Card 1: Starter */}
          <motion.div
            variants={fadeInUp}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl border border-[#E5E8EF] p-8 flex flex-col justify-between shadow-2xs saas-flicker-card saas-flicker-border-orange delay-stagger-1"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#737B8C]">
                Starter Plan
              </span>
              <h3 className="text-2xl font-black text-[#111B3C] mt-1 mb-2">Merchant Launch</h3>
              <p className="text-xs text-[#737B8C] mb-6 leading-relaxed">
                Perfect for growing sellers launching up to 2 distinct storefronts.
              </p>

              <div className="mb-6 pb-6 border-b border-[#E5E8EF]">
                <span className="text-4xl font-black text-[#111B3C] font-display">
                  {billingPeriod === "monthly" ? "$49" : "$39"}
                </span>
                <span className="text-xs text-[#737B8C] font-semibold"> / month</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#111B3C] font-medium mb-8">
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>2 Independent Storefronts</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Up to 500 Active SKUs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Zoho Commerce API Sync</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Basic Theme Customizer</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Standard Email Support</span>
                </li>
              </ul>
            </div>

            <Link
              href="/admin/register"
              className="w-full text-center py-3 rounded-xl border border-[#111B3C] text-[#111B3C] hover:bg-[#111B3C] hover:text-white font-bold text-sm transition-all"
            >
              Get Started
            </Link>
          </motion.div>

          {/* Card 2: Professional (Most Popular - Navy & Orange) */}
          <motion.div
            variants={fadeInUp}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="bg-[#111B3C] text-white rounded-3xl p-8 flex flex-col justify-between shadow-xl relative border-2 border-[#FF6B35] saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark saas-periodic-sweep"
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#FF6B35] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
              Most Popular
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]">
                Professional Plan
              </span>
              <h3 className="text-2xl font-black text-white mt-1 mb-2">Multi-Brand Network</h3>
              <p className="text-xs text-white/70 mb-6 leading-relaxed">
                For expanding enterprises managing multiple retail and B2B channels.
              </p>

              <div className="mb-6 pb-6 border-b border-white/10">
                <span className="text-4xl font-black text-white font-display">
                  {billingPeriod === "monthly" ? "$129" : "$99"}
                </span>
                <span className="text-xs text-white/70 font-semibold"> / month</span>
              </div>

              <ul className="space-y-3.5 text-xs text-white font-medium mb-8">
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <span>Up to 10 Storefronts</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <span>Unlimited Products & Variants</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <span>Real-Time Bi-Directional Sync</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <span>Full Theme Customizer & Banners</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <span>Multi-Warehouse Stock Sync</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <span>Priority Support & Webhooks</span>
                </li>
              </ul>
            </div>

            <Link
              href="/admin/register"
              className="w-full text-center py-3.5 rounded-xl bg-[#FF6B35] hover:bg-[#E85E22] text-white font-bold text-sm shadow-md transition-all hover:scale-[1.01]"
            >
              Start 14-Day Free Trial
            </Link>
          </motion.div>

          {/* Card 3: Enterprise */}
          <motion.div
            variants={fadeInUp}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl border border-[#E5E8EF] p-8 flex flex-col justify-between shadow-2xs saas-flicker-card saas-flicker-border-purple delay-stagger-3"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7957FF]">
                Enterprise Plan
              </span>
              <h3 className="text-2xl font-black text-[#111B3C] mt-1 mb-2">Custom Infrastructure</h3>
              <p className="text-xs text-[#737B8C] mb-6 leading-relaxed">
                Dedicated cloud instances, bespoke Zoho integrations, and SLA guarantees.
              </p>

              <div className="mb-6 pb-6 border-b border-[#E5E8EF]">
                <span className="text-4xl font-black text-[#111B3C] font-display">Custom</span>
                <span className="text-xs text-[#737B8C] font-semibold"> / bespoke</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#111B3C] font-medium mb-8">
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Unlimited Storefronts & Brands</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Custom Domain Routing & SSL</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Dedicated Sync Infrastructure</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>99.99% Uptime SLA Agreement</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheck className="text-[#10B981] w-4 h-4 flex-shrink-0" />
                  <span>Dedicated Account Architect</span>
                </li>
              </ul>
            </div>

            <a
              href="#contact"
              className="w-full text-center py-3 rounded-xl border border-[#111B3C] text-[#111B3C] hover:bg-[#111B3C] hover:text-white font-bold text-sm transition-all"
            >
              Contact Sales
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

