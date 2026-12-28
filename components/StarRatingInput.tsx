"use client";

import React, { useState } from "react";
import { FiStar } from "react-icons/fi";

interface StarRatingInputProps {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
  label?: string;
}

export default function StarRatingInput({
  value,
  onChange,
  disabled = false,
  label = "Rating",
}: StarRatingInputProps) {
  const [hovered, setHovered] = useState<number>(0);

  const handleKeyDown = (e: React.KeyboardEvent, star: number) => {
    if (disabled) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(Math.min(5, (value || star) + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(Math.max(1, (value || star) - 1));
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onChange(star);
    }
  };

  const active = hovered || value;

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex items-center gap-1"
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isSelected = value === star;
        const isFilled = star <= active;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            disabled={disabled}
            tabIndex={value === 0 ? (star === 1 ? 0 : -1) : isSelected ? 0 : -1}
            onClick={() => !disabled && onChange(star)}
            onMouseEnter={() => !disabled && setHovered(star)}
            onKeyDown={(e) => handleKeyDown(e, star)}
            className="p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-primary)] disabled:opacity-50 cursor-pointer"
          >
            <FiStar
              className={`w-5 h-5 transition-colors ${
                isFilled
                  ? "fill-amber-400 text-amber-400"
                  : "text-[var(--border-color)] hover:text-amber-300"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
