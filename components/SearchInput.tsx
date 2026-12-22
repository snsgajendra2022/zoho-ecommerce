// *********************
// Role of the component: Search input in header
// Name of the component: SearchInput.tsx
// Version: 4.0 – Professional Modern Ecommerce Theme
// *********************

"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { sanitize } from "@/lib/sanitize";
import { FiSearch } from "react-icons/fi";
import { useStore } from "@/context/StoreContext";
import { buildSearchUrl } from "@/lib/storeUrl";

const SearchInput = () => {
  const [searchInput, setSearchInput] = useState<string>("");
  const router = useRouter();
  const storeContext = useStore();
  const storeSlug = storeContext?.storeSlug;
  const storeName = storeContext?.storeName;

  const searchProducts = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const sanitizedSearch = sanitize(searchInput);
    if (!sanitizedSearch.trim()) return;

    if (storeSlug) {
      // Store-scoped search stays strictly inside current store
      router.push(buildSearchUrl(storeSlug, sanitizedSearch));
    } else {
      router.push(`/search?search=${encodeURIComponent(sanitizedSearch)}`);
    }
    setSearchInput("");
  };

  const placeholderText = storeName
    ? `Search in ${storeName}…`
    : storeSlug
    ? `Search in store…`
    : "Search products, brands, categories…";

  return (
    <form className="flex w-full" onSubmit={searchProducts}>
      <div className="relative flex-1 min-w-0 flex items-center">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-sm pointer-events-none z-10" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={placeholderText}
          id="header-search"
          className="flex-1 min-w-0 h-10 pl-10 pr-3.5 border border-[var(--border-color)] border-r-0 rounded-l-xl bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-none focus:border-[var(--btn-primary)] focus:bg-[var(--bg-surface)] transition-all shadow-2xs"
        />
        <button
          type="submit"
          className="h-10 px-5 bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-bold text-xs rounded-r-xl transition-colors whitespace-nowrap shadow-2xs"
        >
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchInput;
