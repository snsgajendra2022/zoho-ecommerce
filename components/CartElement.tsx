// *********************
// Role of the component: Cart icon with badge in the header
// Name of the component: CartElement.tsx
// Version: 4.0 – Professional Modern Ecommerce Theme
// *********************

"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FiShoppingCart } from "react-icons/fi";
import { useProductStore } from "@/app/_zustand/store";
import { useStore } from "@/context/StoreContext";
import { buildCartUrl } from "@/lib/storeUrl";

const CartElement = () => {
  const [mounted, setMounted] = useState(false);
  const storeContext = useStore();
  const { allQuantity, getStoreQuantity } = useProductStore();
  const storeSlug = storeContext?.storeSlug;
  const cartUrl = buildCartUrl(storeSlug);

  useEffect(() => {
    setMounted(true);
  }, []);

  const count = mounted ? (storeSlug ? getStoreQuantity(storeSlug) : allQuantity) : 0;

  return (
    <Link href={cartUrl} className="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[var(--hover-bg)] transition-colors" aria-label="Shopping cart">
      <FiShoppingCart className="text-xl text-[var(--text-primary)]" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-[10px] font-bold rounded-full flex items-center justify-center px-1">
          {count}
        </span>
      )}
    </Link>
  );
};

export default CartElement;