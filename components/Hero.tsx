// *********************
// Role of the component: Hero section on home page
// Name of the component: Hero.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme (#FAFAFA / #2563EB)
// *********************

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiArrowRight, FiShoppingBag, FiTruck } from "react-icons/fi";

const Hero = () => {
  return (
    <section className="bg-[#FAFAFA] border-b border-[#E5E5E5] py-12 lg:py-16">
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* ── Left: Copy ── */}
          <div className="lg:col-span-7 flex flex-col gap-5 order-2 lg:order-1">
            {/* Minimal Badge */}
            <div className="inline-flex items-center gap-2 self-start">
              <span className="bg-white border border-[#E5E5E5] text-[#171717] text-xs font-semibold px-3 py-1 rounded-full shadow-subtle">
                Next-Gen Electronics 2026
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#171717] leading-[1.1]">
              Premium Tech for <br />
              Modern Professionals
            </h1>

            {/* Sub-copy */}
            <p className="text-[#737373] text-sm sm:text-base leading-relaxed max-w-xl">
              Discover flagship smartphones, high-performance laptops, cameras, and audio gear curated for tech enthusiasts who demand the best.
            </p>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-6 py-4 border-y border-[#E5E5E5] my-2 max-w-lg">
              {[
                { value: "50K+", label: "Happy Customers" },
                { value: "2.4K+", label: "Flagship Products" },
                { value: "4.9 / 5", label: "Customer Rating" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-xl sm:text-2xl font-bold text-[#171717] font-display">{s.value}</div>
                  <div className="text-xs text-[#737373] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#171717] hover:bg-[#000000] text-white text-sm font-semibold transition-all duration-150 shadow-subtle"
              >
                <FiShoppingBag className="text-sm" />
                <span>Shop Collection</span>
                <FiArrowRight className="text-xs" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-[#F5F5F5] text-[#171717] border border-[#D4D4D4] text-sm font-semibold transition-all duration-150 shadow-subtle"
              >
                <span>View All Products</span>
              </Link>
            </div>
          </div>

          {/* ── Right: Product Showcase ── */}
          <div className="lg:col-span-5 relative flex justify-center items-center order-1 lg:order-2">
            <div className="relative w-full max-w-[420px] aspect-square rounded-xl bg-white border border-[#E5E5E5] shadow-card flex items-center justify-center p-8 group">
              <span className="absolute top-4 right-4 bg-[#FAFAFA] border border-[#E5E5E5] text-[#171717] text-[11px] font-bold px-2.5 py-1 rounded">
                Featured
              </span>

              <Image
                src="/watch for banner.png"
                width={380}
                height={380}
                alt="Featured Smartwatch"
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 ease-out"
                priority
              />

              <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 bg-white border border-[#E5E5E5] text-[#171717] text-xs font-semibold px-4 py-1.5 rounded-full shadow-card whitespace-nowrap flex items-center gap-2">
                <FiTruck className="text-[#171717] text-sm" />
                <span>Free Express Shipping Over $50</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
