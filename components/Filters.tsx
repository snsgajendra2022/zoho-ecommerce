// *********************
// Role of the component: Filters on shop page
// Name of the component: Filters.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme (#2563EB)
// *********************

"use client";
import { formatPrice } from "@/lib/money";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useSortStore } from "@/app/_zustand/sortStore";
import { usePaginationStore } from "@/app/_zustand/paginationStore";
import { FiFilter, FiRotateCcw } from "react-icons/fi";

interface InputCategory {
  inStock: { text: string; isChecked: boolean };
  outOfStock: { text: string; isChecked: boolean };
  priceFilter: { text: string; value: number };
  ratingFilter: { text: string; value: number };
}

const Filters = () => {
  const pathname = usePathname();
  const { replace } = useRouter();

  const { page } = usePaginationStore();

  const [inputCategory, setInputCategory] = useState<InputCategory>({
    inStock: { text: "instock", isChecked: true },
    outOfStock: { text: "outofstock", isChecked: true },
    priceFilter: { text: "price", value: 3000 },
    ratingFilter: { text: "rating", value: 0 },
  });
  const { sortBy } = useSortStore();

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("outOfStock", inputCategory.outOfStock.isChecked.toString());
    params.set("inStock", inputCategory.inStock.isChecked.toString());
    params.set("rating", inputCategory.ratingFilter.value.toString());
    params.set("price", inputCategory.priceFilter.value.toString());
    params.set("sort", sortBy);
    params.set("page", page.toString());
    replace(`${pathname}?${params}`);
  }, [inputCategory, sortBy, page]);

  const handleReset = () => {
    setInputCategory({
      inStock: { text: "instock", isChecked: true },
      outOfStock: { text: "outofstock", isChecked: true },
      priceFilter: { text: "price", value: 3000 },
      ratingFilter: { text: "rating", value: 0 },
    });
  };

  return (
    <div className="bg-[var(--bg-surface)] rounded-xl p-5 border border-[var(--border-color)] shadow-card space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-2">
          <FiFilter className="text-[var(--text-primary)] text-sm" />
          <h3 className="text-sm font-bold text-[var(--text-primary)] font-display">Filters</h3>
        </div>
        <button
          onClick={handleReset}
          className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1"
        >
          <FiRotateCcw className="text-xs" /> Reset
        </button>
      </div>

      {/* Availability Filter */}
      <div className="space-y-2.5">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Availability
        </h4>
        <div className="space-y-2">
          <label className="cursor-pointer flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors">
            <input
              type="checkbox"
              checked={inputCategory.inStock.isChecked}
              onChange={() =>
                setInputCategory({
                  ...inputCategory,
                  inStock: {
                    text: "instock",
                    isChecked: !inputCategory.inStock.isChecked,
                  },
                })
              }
              className="w-4 h-4 rounded text-[var(--text-primary)] border-[var(--border-input)] focus:ring-[var(--btn-primary)]"
            />
            <span>In Stock Only</span>
          </label>

          <label className="cursor-pointer flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors">
            <input
              type="checkbox"
              checked={inputCategory.outOfStock.isChecked}
              onChange={() =>
                setInputCategory({
                  ...inputCategory,
                  outOfStock: {
                    text: "outofstock",
                    isChecked: !inputCategory.outOfStock.isChecked,
                  },
                })
              }
              className="w-4 h-4 rounded text-[var(--text-primary)] border-[var(--border-input)] focus:ring-[var(--btn-primary)]"
            />
            <span>Out of Stock</span>
          </label>
        </div>
      </div>

      <div className="h-px bg-[var(--hover-bg)]" />

      {/* Price Range Filter */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Max Price
          </h4>
          <span className="text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-primary)] border border-[var(--border-color)] px-2 py-0.5 rounded">
            {formatPrice(inputCategory.priceFilter.value)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={3000}
          step={50}
          value={inputCategory.priceFilter.value}
          className="w-full accent-[var(--btn-primary)] cursor-pointer"
          onChange={(e) =>
            setInputCategory({
              ...inputCategory,
              priceFilter: {
                text: "price",
                value: Number(e.target.value),
              },
            })
          }
        />
        <div className="flex justify-between text-[10px] text-[var(--text-secondary)] font-medium">
          <span>₹0</span>
          <span>₹1,500</span>
          <span>₹3,000</span>
        </div>
      </div>

      <div className="h-px bg-[var(--hover-bg)]" />

      {/* Rating Filter */}
      <div className="space-y-2.5">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Minimum Rating
        </h4>
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 3, 4, 5].map((stars) => {
            const isSelected = inputCategory.ratingFilter.value === stars;
            return (
              <button
                key={stars}
                type="button"
                onClick={() =>
                  setInputCategory({
                    ...inputCategory,
                    ratingFilter: { text: "rating", value: stars },
                  })
                }
                className={`py-1.5 px-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border transition-all ${
                  isSelected
                    ? "bg-[var(--btn-primary)] text-[var(--btn-primary-text)] border-[var(--btn-primary)]"
                    : "bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-surface)]"
                }`}
              >
                <span>{stars === 0 ? "All" : `${stars}★`}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Filters;
