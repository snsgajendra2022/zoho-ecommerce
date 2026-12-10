// *********************
// Role of the component: Standard pagination component
// Name of the component: Pagination.tsx
// Version: 4.0 – Professional Modern Ecommerce Theme
// *********************

"use client";
import { usePaginationStore } from "@/app/_zustand/paginationStore";
import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Pagination = () => {
  const { page, incrementPage, decrementPage } = usePaginationStore();

  return (
    <div className="flex items-center justify-center gap-1.5 py-8">
      <button
        onClick={decrementPage}
        disabled={page <= 1}
        className="flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--hover-bg)] disabled:opacity-40 disabled:pointer-events-none transition-all duration-150 shadow-subtle"
        aria-label="Previous page"
      >
        <FiChevronLeft className="text-base" />
      </button>

      <div className="flex items-center gap-1">
        {[...Array(Math.max(1, page + 1))].map((_, i) => {
          const p = i + 1;
          if (p < page - 1 || p > page + 1) return null;
          return (
            <button
              key={p}
              className={`w-9 h-9 rounded-lg font-semibold text-xs transition-all duration-150 ${
                p === page
                  ? "bg-[var(--btn-primary)] text-[var(--btn-primary-text)]"
                  : "border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--hover-bg)]"
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>

      <button
        onClick={incrementPage}
        className="flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-all duration-150 shadow-subtle"
        aria-label="Next page"
      >
        <FiChevronRight className="text-base" />
      </button>
    </div>
  );
};

export default Pagination;
