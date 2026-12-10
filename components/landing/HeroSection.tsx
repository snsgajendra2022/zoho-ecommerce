"use client";

import React from "react";
import Link from "next/link";
import { FiArrowRight, FiCheck, FiSliders, FiCheckCircle, FiTrendingUp } from "react-icons/fi";
import { motion } from "framer-motion";
import { fadeInUp, fadeIn } from "./animations";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative pt-12 pb-20 lg:pt-20 lg:pb-32 overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F6F8FC] to-[#FFFFFF]"
    >
      {/* Subtle Static Radial Glow Backdrops (Linear & Stripe style) */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-tr from-[#7957FF]/8 via-[#FF6B35]/8 to-transparent rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute top-1/3 -right-32 w-[400px] h-[400px] bg-[#FF6B35]/5 rounded-full blur-[120px]" />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Value Proposition & CTAs */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="lg:col-span-6 xl:col-span-6 space-y-6 text-center lg:text-left"
          >
            {/* Announcement Badge */}
            <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF1F7] border border-[#E5E8EF] text-xs font-bold text-[#111B3C] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
              <span>Next-Gen Multi-Commerce SaaS</span>
              <span className="text-[#737B8C]">•</span>
              <span className="text-[#7957FF] flex items-center gap-1">
                Powered by Zoho <FiArrowRight className="w-3 h-3" />
              </span>
            </motion.div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[64px] font-black tracking-tight text-[#111B3C] leading-[1.08]">
              One Platform. <br />
              <span className="text-[#252B3A]">Every Store.</span> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] to-[#7957FF]">
                Complete Control.
              </span>
            </h1>

            {/* Supporting Description */}
            <motion.p
              variants={fadeIn}
              custom={1}
              className="text-base sm:text-lg text-[#737B8C] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal"
            >
              Launch, manage and grow multiple online stores with the power of Zoho Commerce.
              Manage products, orders, inventory and customers from one intelligent platform.
            </motion.p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                href="/admin/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-bold text-white bg-[#FF6B35] hover:bg-[#E85E22] rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
              >
                <span>Create Your Store</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-bold text-[#111B3C] bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl shadow-2xs hover:border-[#111B3C] transition-all"
              >
                <span>Explore Platform</span>
                <FiSliders className="w-4 h-4 text-[#737B8C]" />
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-[#737B8C]">
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-[#10B981] w-4 h-4" /> Instant Setup
              </span>
              <span className="text-[#E5E8EF]">•</span>
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-[#10B981] w-4 h-4" /> Official Zoho APIs
              </span>
              <span className="text-[#E5E8EF]">•</span>
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-[#10B981] w-4 h-4" /> 99.9% Sync Uptime
              </span>
              <span className="text-[#E5E8EF]">•</span>
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-[#10B981] w-4 h-4" /> Enterprise Ready
              </span>
            </div>
          </motion.div>

          {/* Right Column: Clean 2D SaaS Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.215, 0.61, 0.355, 1] }}
            className="lg:col-span-6 xl:col-span-6 relative"
          >
            <div className="relative">
              {/* Main Dashboard Preview Card */}
              <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-lg p-5 sm:p-6 relative z-10 saas-flicker-card saas-flicker-border-orange saas-periodic-sweep">
                {/* Window Frame Bar */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E8EF]">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
                    <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                    <div className="w-3 h-3 rounded-full bg-[#10B981]" />
                    <span className="ml-2 text-xs font-mono font-bold text-[#737B8C]">
                      admin.zoho-ecommerce.io
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Zoho Sync: Active
                    </span>
                  </div>
                </div>

                {/* Top Metrics Row */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-[#F6F8FC] rounded-xl p-3 border border-[#E5E8EF]">
                    <span className="text-[10px] text-[#737B8C] font-semibold block">Today Revenue</span>
                    <span className="text-base sm:text-lg font-black text-[#111B3C] font-display">$84,290</span>
                    <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">+18.4% vs yday</span>
                  </div>
                  <div className="bg-[#F6F8FC] rounded-xl p-3 border border-[#E5E8EF]">
                    <span className="text-[10px] text-[#737B8C] font-semibold block">Active Orders</span>
                    <span className="text-base sm:text-lg font-black text-[#111B3C] font-display">142</span>
                    <span className="text-[10px] text-blue-600 font-bold block mt-0.5">18 in shipping</span>
                  </div>
                  <div className="bg-[#F6F8FC] rounded-xl p-3 border border-[#E5E8EF]">
                    <span className="text-[10px] text-[#737B8C] font-semibold block">Active Stores</span>
                    <span className="text-base sm:text-lg font-black text-[#7957FF] font-display">12 Live</span>
                    <span className="text-[10px] text-[#737B8C] font-bold block mt-0.5">All Synced</span>
                  </div>
                </div>

                {/* Realistic Mini Queue */}
                <div className="bg-white rounded-xl border border-[#E5E8EF] p-3 mb-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#111B3C] mb-2">
                    <span>Order Fulfillment Velocity</span>
                    <span className="text-[10px] text-[#7957FF] font-mono">Real-Time Queue</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#F6F8FC] text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#FF6B35]">#ORD-9024</span>
                        <span className="font-medium text-[#111B3C] truncate max-w-[140px] sm:max-w-none">
                          Banarasi Silk Saree (Red)
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Delivered
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#F6F8FC] text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#FF6B35]">#ORD-9023</span>
                        <span className="font-medium text-[#111B3C] truncate max-w-[140px] sm:max-w-none">
                          Apex Pro Hall-Effect Keyboard
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                        Shipped
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#F6F8FC] text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#FF6B35]">#ORD-9022</span>
                        <span className="font-medium text-[#111B3C] truncate max-w-[140px] sm:max-w-none">
                          Solid Oak Dining Set
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Zoho Processing
                      </span>
                    </div>
                  </div>
                </div>

                {/* Connected Storefront Strip */}
                <div className="p-2.5 rounded-xl bg-[#111B3C] text-white flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-bold">yourdomain.com/sonicwave</span>
                  </div>
                  <span className="text-[10px] font-mono text-white/70">Storefront Active</span>
                </div>
              </div>

              {/* Gentle 2D Floating Notification Chips (Low displacement ±4px) */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="hidden sm:flex items-center gap-3 p-3 bg-white rounded-xl border border-[#E5E8EF] shadow-md absolute -top-5 -right-5 z-20 saas-flicker-card saas-flicker-border-purple delay-stagger-2"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <FiCheckCircle className="text-base" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111B3C]">Zoho Inventory Synced</p>
                  <p className="text-[10px] text-[#737B8C]">1,420 items verified in 0.4s</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.45 }}
                className="hidden sm:flex items-center gap-3 p-3 bg-white rounded-xl border border-[#E5E8EF] shadow-md absolute -bottom-5 -left-5 z-20 saas-flicker-card saas-flicker-border-orange delay-stagger-4"
              >
                <div className="w-8 h-8 rounded-lg bg-[#FF6B35]/10 text-[#FF6B35] flex items-center justify-center font-bold">
                  <FiTrendingUp className="text-base" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111B3C]">Store Growth +28.4%</p>
                  <p className="text-[10px] text-[#737B8C]">4 new storefronts launched</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

