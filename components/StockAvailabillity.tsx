// *********************
// Role of the component: Stock availability component
// Name of the component: StockAvailabillity.tsx
// Version: 6.0 – Standard Semantic Theme
// *********************

import React from "react";
import { FiCheck, FiX } from "react-icons/fi";

const StockAvailabillity = ({
  stock,
  inStock = 1,
}: {
  stock?: number;
  inStock: number;
}) => {
  const isAvailable = inStock === 1;

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Availability:</span>
      {isAvailable ? (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium text-[var(--text-primary)] bg-[var(--hover-bg)] border border-[var(--border-color)]">
          <FiCheck className="text-[var(--text-primary)] text-xs" />
          {typeof stock === "number" && stock > 0
            ? `In Stock (${stock} units ready to ship)`
            : "In Stock"}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium text-[var(--text-secondary)] bg-[var(--hover-bg)] border border-[var(--border-color)]">
          <FiX className="text-[var(--text-secondary)] text-xs" />
          Out of Stock
        </span>
      )}
    </div>
  );
};

export default StockAvailabillity;