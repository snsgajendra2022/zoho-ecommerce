"use client";

import React, { useState } from "react";
import { FiLayers } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { fadeInUp, defaultViewport, tabContentVariants } from "./animations";

interface ArchitectureStore {
  id: number;
  name: string;
  slug: string;
  theme: string;
  color: string;
  bannerText: string;
  products: number;
  logoLetter: string;
  status: string;
}

export default function ArchitectureSection() {
  const [selectedStoreIndex, setSelectedStoreIndex] = useState<number>(0);

  const architectureStores: ArchitectureStore[] = [
    {
      id: 0,
      name: "SonicWave Audio",
      slug: "sonicwave",
      theme: "Modern Dark Studio",
      color: "#FF6B35",
      bannerText: "Pro Studio Monitors & ANC Wireless Earbuds",
      products: 24,
      logoLetter: "S",
      status: "Synced with Zoho",
    },
    {
      id: 1,
      name: "Gajendra Fashion",
      slug: "gajendra",
      theme: "Luxury Saree & Handloom",
      color: "#E11D48",
      bannerText: "Handwoven Banarasi Silk & Royal Sherwanis",
      products: 52,
      logoLetter: "G",
      status: "Synced with Zoho",
    },
    {
      id: 2,
      name: "Vanguard Living",
      slug: "vanguard",
      theme: "Nordic Minimalist Interior",
      color: "#10B981",
      bannerText: "Solid Oak Tables & Hand-blown Glassware",
      products: 38,
      logoLetter: "V",
      status: "Synced with Zoho",
    },
    {
      id: 3,
      name: "Apex Peripherals",
      slug: "apex",
      theme: "Cyber Esports Gaming",
      color: "#7957FF",
      bannerText: "Hall-Effect 8K Keyboards & Ultralight Mice",
      products: 41,
      logoLetter: "A",
      status: "Synced with Zoho",
    },
  ];

  const activeStore = architectureStores[selectedStoreIndex];

  return (
    <section id="architecture" className="py-24 lg:py-32 bg-[#FFFFFF] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF1F7] border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
            <FiLayers className="text-[#7957FF]" />
            <span>Multi-Tenant Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            Manage Unlimited Stores From One Platform.
          </h2>
          <p className="text-base text-[#737B8C]">
            A centralized administrative plane orchestrates distinct, fully branded storefronts. Each store
            retains its own unique branding, logos, banners, themes, and curated product catalogs.
          </p>
        </motion.div>

        {/* 2D Architecture Canvas */}
        <div className="bg-[#F6F8FC] rounded-3xl border border-[#E5E8EF] p-6 lg:p-12 shadow-sm">
          {/* Top Level: Central Admin Dashboard Node */}
          <div className="max-w-md mx-auto p-5 rounded-2xl bg-[#111B3C] text-white text-center shadow-md relative saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark delay-stagger-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF6B35] block mb-1">
              Central Master Controller
            </span>
            <h3 className="text-lg font-bold">Enterprise Administrator Cockpit</h3>
            <p className="text-xs text-white/70 mt-1">
              Unified governance over all merchants, Zoho sync keys, catalogs, and payouts.
            </p>
          </div>

          {/* Clean 2D SVG Connection Lines */}
          <div className="w-full max-w-3xl mx-auto my-3 h-10 hidden sm:block">
            <svg className="w-full h-full" viewBox="0 0 600 40" fill="none">
              <path
                d="M 300 0 L 300 20 M 300 20 L 75 20 L 75 40 M 300 20 L 225 20 L 225 40 M 300 20 L 375 20 L 375 40 M 300 20 L 525 20 L 525 40"
                stroke="#CBD5E1"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="300" cy="20" r="3" fill="#FF6B35" />
            </svg>
          </div>

          {/* Storefront Selector Grid (4 Stores) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 mt-2">
            {architectureStores.map((store, idx) => {
              const isSelected = selectedStoreIndex === idx;
              const delayClass = `delay-stagger-${idx + 1}`;
              return (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => setSelectedStoreIndex(idx)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer saas-flicker-card saas-flicker-border-purple ${delayClass} ${
                    isSelected
                      ? "bg-white border-[#111B3C] shadow-md ring-2 ring-[#111B3C]/10 -translate-y-1"
                      : "bg-white/70 border-[#E5E8EF] hover:bg-white hover:border-[#111B3C]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-xs"
                      style={{ backgroundColor: store.color }}
                    >
                      {store.logoLetter}
                    </div>
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${store.color}15`,
                        color: store.color,
                      }}
                    >
                      Store {idx + 1}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-[#111B3C]">{store.name}</h4>
                  <p className="text-xs text-[#737B8C] mt-0.5 font-mono">/{store.slug}</p>

                  <div className="mt-3 pt-3 border-t border-[#E5E8EF] flex items-center justify-between text-[11px] text-[#737B8C]">
                    <span>{store.theme}</span>
                    <span className="font-bold text-[#111B3C]">{store.products} SKUs</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dynamic 2D Storefront Mockup Preview */}
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-sm saas-flicker-card saas-flicker-border-orange saas-periodic-sweep">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-[#E5E8EF]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C]">
                  Selected Live Storefront Preview
                </span>
                <h3 className="text-lg font-bold text-[#111B3C] mt-0.5">
                  {activeStore.name} — <span className="font-mono text-sm text-[#FF6B35]">yourdomain.com/{activeStore.slug}</span>
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {activeStore.status}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeStore.id}
                variants={tabContentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-4"
              >
                {/* 2D Flat Storefront Banner */}
                <div
                  className="p-6 rounded-xl text-white flex flex-col justify-between"
                  style={{ backgroundColor: activeStore.color }}
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                    {activeStore.theme}
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black mt-2 mb-3 max-w-md">
                    {activeStore.bannerText}
                  </h4>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 rounded bg-white text-[#111B3C] text-xs font-bold">
                      Shop Collection
                    </span>
                  </div>
                </div>

                {/* Flat Products Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="p-3 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC]">
                      <div className="w-full h-16 rounded-lg bg-white border border-[#E5E8EF] flex items-center justify-center mb-2 font-mono text-[10px] text-[#737B8C]">
                        SKU #{item}
                      </div>
                      <p className="font-bold text-[#111B3C] truncate">{activeStore.name} Product {item}</p>
                      <p className="text-[10px] text-[#FF6B35] font-bold mt-0.5">$89.00</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

