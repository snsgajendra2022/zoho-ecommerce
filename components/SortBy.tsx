// *********************
// Role of the component: SortBy
// Name of the component: SortBy.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 1.0
// Component call: <SortBy />
// Input parameters: no input parameters
// Output: select input with options for sorting by a-z, z-a, price low, price high
// *********************

"use client";
import React from "react";
import { useSortStore } from "@/app/_zustand/sortStore";

const SortBy = () => {
  // getting values from Zustand sort store
  const { sortBy, changeSortBy } = useSortStore();

  return (
    <div className="flex items-center gap-2 max-sm:w-full">
      <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Sort by:</span>
      <select
        defaultValue={sortBy}
        onChange={(e) => changeSortBy(e.target.value)}
        className="h-9 px-3 text-xs font-semibold bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl text-[var(--text-primary)] focus:outline-none focus:border-[var(--btn-primary)] focus:bg-[var(--bg-surface)] cursor-pointer max-sm:w-full transition-all shadow-2xs"
        name="sort"
      >
        <option value="defaultSort">Default</option>
        <option value="titleAsc">Name: A to Z</option>
        <option value="titleDesc">Name: Z to A</option>
        <option value="lowPrice">Price: Low to High</option>
        <option value="highPrice">Price: High to Low</option>
      </select>
    </div>
  );
};

export default SortBy;
