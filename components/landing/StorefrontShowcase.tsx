"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArrowRight,
  FiExternalLink,
  FiShoppingBag,
  FiCheckCircle,
  FiLayers,
  FiTrendingUp,
} from "react-icons/fi";
import {
  fadeInUp,
  staggerContainer,
  defaultViewport,
} from "./animations";

interface ShowcaseStore {
  id: string;
  name: string;
  slug: string;
  category: "Electronics" | "Fashion" | "Home" | "Esports";
  tagline: string;
  bannerImage: string;
  themeColor: string;
  accentBg: string;
  productsCount: number;
  monthlyOrders: string;
  featuredProducts: {
    name: string;
    price: string;
    image: string;
  }[];
}

const storesData: ShowcaseStore[] = [
  {
    id: "sonicwave",
    name: "SonicWave Audio",
    slug: "sonicwave",
    category: "Electronics",
    tagline: "Pro Studio Monitors & ANC Wireless Earbuds",
    bannerImage: "/slider image 1.webp",
    themeColor: "#FF6B35",
    accentBg: "from-[#FF6B35]/20 to-transparent",
    productsCount: 24,
    monthlyOrders: "1,420+",
    featuredProducts: [
      { name: "Pro ANC Studio Headset", price: "$249.00", image: "/product1.webp" },
      { name: "True Wireless Earbuds", price: "$129.00", image: "/product2.webp" },
      { name: "Hi-Res Desktop DAC", price: "$189.00", image: "/product3.webp" },
    ],
  },
  {
    id: "gajendra",
    name: "Gajendra Fashion",
    slug: "gajendra",
    category: "Fashion",
    tagline: "Handwoven Banarasi Silk & Royal Couture",
    bannerImage: "/slider image 2.webp",
    themeColor: "#E11D48",
    accentBg: "from-[#E11D48]/20 to-transparent",
    productsCount: 52,
    monthlyOrders: "2,840+",
    featuredProducts: [
      { name: "Banarasi Crimson Silk Saree", price: "₹8,499", image: "/product4.webp" },
      { name: "Embroidered Royal Kurta", price: "₹4,299", image: "/product5.webp" },
      { name: "Zari Handloom Dupatta", price: "₹2,199", image: "/product6.webp" },
    ],
  },
  {
    id: "vanguard",
    name: "Vanguard Living",
    slug: "vanguard",
    category: "Home",
    tagline: "Nordic Minimalist Interior & Handcrafted Oak",
    bannerImage: "/slider image 3.webp",
    themeColor: "#10B981",
    accentBg: "from-[#10B981]/20 to-transparent",
    productsCount: 38,
    monthlyOrders: "980+",
    featuredProducts: [
      { name: "Solid Oak Dining Chair", price: "$280.00", image: "/product7.webp" },
      { name: "Ceramic Minimalist Vase", price: "$65.00", image: "/product8.webp" },
      { name: "Ambient Arc Table Lamp", price: "$145.00", image: "/product9.webp" },
    ],
  },
  {
    id: "apex",
    name: "Apex Peripherals",
    slug: "apex",
    category: "Esports",
    tagline: "Hall-Effect 8K Keyboards & Ultralight Mice",
    bannerImage: "/slider image 1.webp",
    themeColor: "#7957FF",
    accentBg: "from-[#7957FF]/20 to-transparent",
    productsCount: 41,
    monthlyOrders: "3,150+",
    featuredProducts: [
      { name: "Apex Pro 8K Magnetic Keyboard", price: "$199.00", image: "/product10.webp" },
      { name: "Ultralight Wireless Mouse", price: "$89.00", image: "/product11.webp" },
      { name: "Precision Glass Mousepad", price: "$59.00", image: "/product12.webp" },
    ],
  },
];

export default function StorefrontShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "Electronics", "Fashion", "Home", "Esports"];

  const filteredStores =
    selectedCategory === "All"
      ? storesData
      : storesData.filter((store) => store.category === selectedCategory);

  return (
    <section
      id="storefronts"
      className="py-24 lg:py-32 bg-[#111B3C] text-white relative overflow-hidden"
    >
      {/* Subtle 2D static radial backdrop glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-[#7957FF]/10 rounded-full blur-[160px]" />
      <div className="pointer-events-none absolute top-0 right-0 w-[450px] h-[450px] bg-[#FF6B35]/8 rounded-full blur-[140px]" />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-12 space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-white shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live Storefront Showcase</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            One Platform. Unlimited Storefronts.
          </h2>

          <p className="text-base text-white/70 leading-relaxed">
            Every merchant operates on a dedicated domain with bespoke styling, tailored catalogs,
            and independent checkout branding — all powered by our centralized Zoho synchronization engine.
          </p>

          {/* 2D Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                    active
                      ? "bg-white text-[#111B3C] shadow-sm scale-105"
                      : "bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 2D Store Showcase Grid */}
        <motion.div
          layout
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredStores.map((store, sIdx) => {
              const delayClass = `delay-stagger-${(sIdx % 4) + 1}`;
              return (
                <motion.div
                  key={store.id}
                  layout
                  variants={fadeInUp}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className={`rounded-3xl border border-white/10 bg-[#0E1731] overflow-hidden shadow-xl flex flex-col justify-between group hover:border-white/25 transition-all duration-300 saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark ${delayClass}`}
                >
                {/* Store Top Banner Mockup */}
                <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-slate-900">
                  <Image
                    src={store.bannerImage}
                    alt={store.name}
                    fill
                    className="object-cover opacity-85 group-hover:scale-105 transition-transform duration-500 ease-out"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1731] via-[#0E1731]/40 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span
                      className="px-3 py-1 rounded-full text-[11px] font-bold text-white shadow-sm flex items-center gap-1.5 backdrop-blur-md"
                      style={{ backgroundColor: `${store.themeColor}CC` }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      {store.category}
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#111B3C]/80 text-white/90 border border-white/15 backdrop-blur-md">
                      <FiCheckCircle className="text-emerald-400 w-3 h-3" />
                      Zoho Synced
                    </span>
                  </div>

                  {/* Store Name & Domain Handle Overlay */}
                  <div className="absolute bottom-4 left-5 right-5">
                    <h3 className="text-2xl font-black text-white drop-shadow-sm flex items-center gap-2">
                      {store.name}
                    </h3>
                    <p className="text-xs text-white/80 font-mono mt-0.5">
                      yourdomain.com/{store.slug}
                    </p>
                  </div>
                </div>

                {/* Store Body & Products */}
                <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-white/70 line-clamp-2 leading-relaxed">
                      {store.tagline}
                    </p>

                    {/* Quick Store Stats Bar */}
                    <div className="grid grid-cols-2 gap-3 my-4 p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                      <div className="flex items-center gap-2">
                        <FiLayers className="text-[#FF6B35]" />
                        <span className="text-white/60">Live Catalog:</span>
                        <span className="font-bold text-white">{store.productsCount} SKUs</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiTrendingUp className="text-emerald-400" />
                        <span className="text-white/60">Orders:</span>
                        <span className="font-bold text-white">{store.monthlyOrders}/mo</span>
                      </div>
                    </div>

                    {/* Featured Product Preview Thumbnails (Real Images) */}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 block mb-2.5">
                        Live Store Catalog Samples
                      </span>
                      <div className="grid grid-cols-3 gap-2.5">
                        {store.featuredProducts.map((prod, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-xl bg-[#111B3C] border border-white/10 hover:border-white/30 transition-all flex flex-col items-center text-center group/item saas-flicker-card saas-flicker-card-dark"
                          >
                            <div className="relative w-full h-16 sm:h-20 rounded-lg overflow-hidden bg-white/5 mb-1.5">
                              <Image
                                src={prod.image}
                                alt={prod.name}
                                fill
                                className="object-cover group-hover/item:scale-105 transition-transform"
                                sizes="(max-width: 768px) 33vw, 15vw"
                              />
                            </div>
                            <p className="text-[11px] font-semibold text-white/90 truncate w-full">
                              {prod.name}
                            </p>
                            <p
                              className="text-[10px] font-extrabold mt-0.5"
                              style={{ color: store.themeColor }}
                            >
                              {prod.price}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-white/50 flex items-center gap-1.5">
                      <FiShoppingBag className="w-3.5 h-3.5" />
                      Independent Shopping Cart
                    </span>
                    <Link
                      href="/admin/register"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] hover:text-white transition-colors group/link"
                    >
                      <span>Preview Storefront</span>
                      <FiArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        </motion.div>

        {/* Bottom Section CTA */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="mt-14 text-center"
        >
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 p-2 sm:p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md max-w-xl mx-auto">
            <p className="text-xs sm:text-sm text-white/80 px-4">
              Need custom storefront themes, subdomain routing, or custom SSL?
            </p>
            <Link
              href="/admin/register"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#FF6B35] hover:bg-[#E85E22] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 flex-shrink-0"
            >
              <span>Build Your Store</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

