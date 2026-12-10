import React from "react";
import { FiClock } from "react-icons/fi";

const UrgencyText = ({ stock }: { stock?: number }) => {
  if (stock == null || stock <= 0) return null;

  return (
    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] text-xs font-medium">
      <FiClock className="text-[var(--text-primary)] text-xs flex-shrink-0" />
      <span>
        High demand item: Only <strong className="font-semibold text-[var(--text-primary)]">{stock} {stock === 1 ? "unit" : "units"}</strong> remaining in stock.
      </span>
    </div>
  );
};

export default UrgencyText;