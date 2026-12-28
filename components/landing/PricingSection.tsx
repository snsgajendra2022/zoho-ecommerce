"use client";

import React from "react";
import { motion } from "framer-motion";
import { FiCheck, FiCreditCard } from "react-icons/fi";
import {
  fadeInUp,
  staggerContainer,
  defaultViewport,
} from "./animations";

export default function PricingSection() {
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

        {/* Blurred Pricing Cards + Coming Soon Overlay */}
        <div className="relative max-w-6xl mx-auto">
          <div
            aria-hidden="true"
            className="blur-md opacity-60 pointer-events-none select-none"
          >
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch"
            >
              {/* Card 1: Starter (hidden on mobile) */}
              <motion.div
                variants={fadeInUp}
                className="hidden lg:flex bg-white rounded-3xl border border-[#E5E8EF] p-8 flex-col justify-between shadow-2xs saas-flicker-card saas-flicker-border-orange delay-stagger-1"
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
                      ₹49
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

                <div className="w-full text-center py-3 rounded-xl border border-[#111B3C] text-[#111B3C] font-bold text-sm">
                  Get Started
                </div>
              </motion.div>

              {/* Card 2: Professional (Most Popular - Navy & Orange, visible on mobile & desktop) */}
              <motion.div
                variants={fadeInUp}
                className="flex bg-[#111B3C] text-white rounded-3xl p-8 flex-col justify-between shadow-xl relative border-2 border-[#FF6B35] saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark saas-periodic-sweep"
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
                      ₹129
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

                <div className="w-full text-center py-3.5 rounded-xl bg-[#FF6B35] text-white font-bold text-sm shadow-md">
                  Start 14-Day Free Trial
                </div>
              </motion.div>

              {/* Card 3: Enterprise (hidden on mobile) */}
              <motion.div
                variants={fadeInUp}
                className="hidden lg:flex bg-white rounded-3xl border border-[#E5E8EF] p-8 flex-col justify-between shadow-2xs saas-flicker-card saas-flicker-border-purple delay-stagger-3"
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

                <div className="w-full text-center py-3 rounded-xl border border-[#111B3C] text-[#111B3C] font-bold text-sm">
                  Contact Sales
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Centered Coming Soon Overlay */}
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              variants={fadeInUp}
              className="bg-white rounded-3xl border border-[#E5E8EF] shadow-xl px-8 py-10 sm:px-12 sm:py-12 max-w-lg w-full text-center space-y-3"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF1F7] border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
                <FiCreditCard className="text-[#FF6B35]" />
                <span>Pricing Plans</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-black text-[#111B3C] tracking-tight">
                Coming Soon
              </h3>
              <p className="text-sm sm:text-base text-[#737B8C] leading-relaxed">
                We are finalising our plans. Pricing details will be available here shortly.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
