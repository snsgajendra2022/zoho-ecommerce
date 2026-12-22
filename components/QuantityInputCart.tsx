// *********************
// Role of the component: Quantity input for cart page
// Name of the component: QuantityInputCart.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 2.0 (Premium Upgrade)
// *********************

"use client";
import { ProductInCart, useProductStore } from "@/app/_zustand/store";
import React, { useState, useEffect } from "react";
import { FiPlus, FiMinus, FiLoader } from "react-icons/fi";
import cartApi from "@/lib/cartApi";
import toast from "react-hot-toast";

const QuantityInputCart = ({ product }: { product: ProductInCart }) => {
  const [quantityCount, setQuantityCount] = useState<number>(product.amount);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const { updateCartAmount, calculateTotals } = useProductStore();

  useEffect(() => {
    setQuantityCount(product.amount);
  }, [product.amount]);

  const handleQuantityChange = async (actionName: string) => {
    if (isUpdating) return;

    const previousQty = quantityCount;
    let newQty = previousQty;

    if (actionName === "plus") {
      newQty = previousQty + 1;
    } else if (actionName === "minus" && previousQty > 1) {
      newQty = previousQty - 1;
    } else {
      return;
    }

    // Validate integer and range
    if (isNaN(newQty) || newQty < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }

    // Optimistically update
    setIsUpdating(true);
    setQuantityCount(newQty);
    const targetStoreSlug = product.storeSlug || useProductStore.getState().activeStoreSlug || undefined;
    updateCartAmount(product.id, newQty, targetStoreSlug);
    calculateTotals(targetStoreSlug);

    try {
      // Call Update Cart API
      const res = await cartApi.updateCart(
        {
          productId: product.id,
          quantity: newQty,
          price: String(product.price),
          name: product.title,
          storeSlug: targetStoreSlug,
        },
        targetStoreSlug
      );

      if (res.ok) {
        // Lets the cart page show the server's new delivery, GST and total
        window.dispatchEvent(new CustomEvent("cart:server", { detail: res.cart }));
      } else {
        // Rollback on failure
        setQuantityCount(previousQty);
        updateCartAmount(product.id, previousQty, targetStoreSlug);
        calculateTotals(targetStoreSlug);
        if (res.status !== 401) {
          toast.error(res.error || "Failed to update cart quantity");
        }
      }
    } catch (err: any) {
      // Rollback on network error
      setQuantityCount(previousQty);
      updateCartAmount(product.id, previousQty, targetStoreSlug);
      calculateTotals(targetStoreSlug);
      toast.error("Network error updating quantity");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div>
      <label htmlFor={`cart-quantity-${product.id}`} className="sr-only">Quantity</label>
      <div className="flex items-center rounded-xl border border-[var(--border-color)] overflow-hidden w-fit bg-[var(--bg-surface)] shadow-2xs">
        <button
          type="button"
          onClick={() => handleQuantityChange("minus")}
          disabled={quantityCount <= 1 || isUpdating}
          className="w-8 h-8 flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Decrease quantity"
        >
          <FiMinus className="text-xs" />
        </button>
        <span
          id={`cart-quantity-${product.id}`}
          className="w-10 h-8 flex items-center justify-center text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] border-x border-[var(--border-color)] select-none"
        >
          {isUpdating ? <FiLoader className="text-xs animate-spin text-[var(--text-secondary)]" /> : quantityCount}
        </span>
        <button
          type="button"
          onClick={() => handleQuantityChange("plus")}
          disabled={isUpdating}
          className="w-8 h-8 flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Increase quantity"
        >
          <FiPlus className="text-xs" />
        </button>
      </div>
    </div>
  );
};

export default QuantityInputCart;
