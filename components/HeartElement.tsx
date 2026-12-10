// *********************
// Role of the component: Wishlist heart icon with badge in the header
// Name of the component: HeartElement.tsx
// Version: 3.0 – Light theme
// *********************

"use client";
import Link from "next/link";
import React from "react";
import { FiHeart } from "react-icons/fi";

const HeartElement = ({ wishQuantity }: { wishQuantity: number }) => {
  return (
    <Link href="/wishlist" className="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[var(--hover-bg)] transition-colors" aria-label="Wishlist">
      <FiHeart className="text-xl text-[var(--text-primary)]" />
      {wishQuantity > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-[10px] font-bold rounded-full flex items-center justify-center px-1">
          {wishQuantity}
        </span>
      )}
    </Link>
  );
};

export default HeartElement;
