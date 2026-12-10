// *********************
// Role of the component: Shop by Category section in a single horizontal line
// Name of the component: CategoryMenu.tsx
// Version: 8.0 – Professional Modern Theme (#FAFAFA / #2563EB)
// *********************

"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import apiClient from "@/lib/api";
import { categoryMenuList } from "@/lib/utils";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const CategoryMenu = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleCategoryClick = (categoryId: string | number) => {
    try {
      const inputObj = {
        id: String(categoryId),
        categoryId: String(categoryId),
      };
      const inputParam = encodeURIComponent(JSON.stringify(inputObj));
      apiClient.get(`/products/by-category?input=${inputParam}`).catch(() => {});
    } catch {}
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="bg-[#FAFAFA] pt-12 pb-14 px-6 lg:px-12">
      <div className="max-w-screen-2xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373] block mb-1">
              Explore Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171717]">
              Shop by Category
            </h2>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2">
            <Link
              href="/shop"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#171717] hover:underline transition-colors mr-2"
            >
              <span>View All</span>
              <FiArrowRight className="text-xs" />
            </Link>

            <button
              type="button"
              aria-label="Scroll left"
              onClick={() => scroll("left")}
              className="w-9 h-9 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center text-[#171717] transition-all shadow-xs active:scale-95"
            >
              <FiChevronLeft className="text-base" />
            </button>
            <button
              type="button"
              aria-label="Scroll right"
              onClick={() => scroll("right")}
              className="w-9 h-9 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center text-[#171717] transition-all shadow-xs active:scale-95"
            >
              <FiChevronRight className="text-base" />
            </button>
          </div>
        </div>

        {/* ── Single Line Categories Row ── */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto scrollbar-hide py-2 scroll-smooth snap-x snap-mandatory"
        >
          {categoryMenuList.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => handleCategoryClick(item.id)}
              className="group flex-shrink-0 w-28 sm:w-32 snap-start flex flex-col items-center text-center p-1.5 transition-all duration-200 cursor-pointer"
            >
              {/* Circular Product Image Cover */}
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] group-hover:border-[#171717] group-hover:shadow-subtle flex items-center justify-center p-3 mb-2.5 overflow-hidden transition-all duration-200">
                <Image
                  src={item.src}
                  width={96}
                  height={96}
                  alt={item.title}
                  className="w-full h-full object-contain relative z-10 group-hover:scale-110 transition-transform duration-300 drop-shadow-xs"
                />
              </div>

              {/* Title & Count */}
              <div className="text-center w-full">
                <h3 className="text-xs sm:text-sm font-bold text-[#171717] transition-colors font-display line-clamp-1 group-hover:text-black">
                  {item.title}
                </h3>
                <span className="text-[11px] font-medium text-[#737373] mt-0.5 block">
                  {item.itemCount || "Explore"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryMenu;
