// *********************
// Role of the component: Quantity input for incrementing and decrementing product quantity
// Name of the component: QuantityInput.tsx
// Version: 5.0 – Minimalist Theme (#FAFAFA / #3B3B3B)
// *********************

"use client";

import React from "react";
import { FiPlus, FiMinus } from "react-icons/fi";

interface QuantityInputProps {
  quantityCount: number;
  setQuantityCount: React.Dispatch<React.SetStateAction<number>>;
}

const QuantityInput = ({ quantityCount, setQuantityCount }: QuantityInputProps) => {
  const handleQuantityChange = (actionName: string): void => {
    if (actionName === "plus") {
      setQuantityCount((prev) => Math.min(prev + 1, 99));
    } else if (actionName === "minus" && quantityCount > 1) {
      setQuantityCount((prev) => Math.max(prev - 1, 1));
    }
  };

  return (
    <div className="flex items-center gap-4">
      <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Quantity:</span>

      <div className="inline-flex items-center rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] p-0.5">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={quantityCount <= 1}
          className="w-8 h-8 rounded bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] disabled:opacity-30 disabled:hover:bg-transparent transition-all"
          onClick={() => handleQuantityChange("minus")}
        >
          <FiMinus className="text-xs" />
        </button>

        <span className="w-10 text-center text-xs font-bold text-[var(--text-primary)] select-none">
          {quantityCount}
        </span>

        <button
          type="button"
          aria-label="Increase quantity"
          className="w-8 h-8 rounded bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-all"
          onClick={() => handleQuantityChange("plus")}
        >
          <FiPlus className="text-xs" />
        </button>
      </div>
    </div>
  );
};

export default QuantityInput;
