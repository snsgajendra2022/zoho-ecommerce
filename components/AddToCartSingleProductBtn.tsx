// *********************
// Role of the component: Button for adding product to the cart on the single product page
// Name of the component: AddToCartSingleProductBtn.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************
"use client";

import React, { useState } from "react";
import { useProductStore } from "@/app/_zustand/store";
import toast from "react-hot-toast";
import { FiShoppingCart, FiCheck, FiLoader } from "react-icons/fi";
import cartApi from "@/lib/cartApi";
import { NEEDS_VARIANT } from "@/lib/variants";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";

const AddToCartSingleProductBtn = ({ product, quantityCount, storeSlug, compact, disabled }: SingleProductBtnProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useSession();
  const { addToCart, calculateTotals } = useProductStore();
  const [buttonState, setButtonState] = useState<"idle" | "adding" | "added">("idle");

  const pickSlug = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : "");
  const resolvedStoreSlug = pickSlug(storeSlug) || pickSlug((product as any)?.storeSlug) || pickSlug((product as any)?.sellerSlug) || "default";

  const handleAddToCart = async () => {
    // 1. Validate Product
    if (!product) {
      toast.error("Product information is missing");
      return;
    }

    const productId = String(product.productId || product.id || "").trim();
    if (!productId) {
      toast.error("Invalid product ID");
      return;
    }

    // 2. Validate Quantity
    const qty = parseInt(String(quantityCount), 10);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Please enter a valid quantity greater than 0");
      return;
    }

    const stock = Number((product as any)?.stockAvailabillity ?? (product as any)?.stock);
    if (!isNaN(stock) && stock > 0 && qty > stock) {
      toast.error(`Requested quantity exceeds available stock (${stock} available)`);
      return;
    }

    // 3. Check Authentication
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const isLoggedIn = status === "authenticated" || !!token;

    if (!isLoggedIn) {
      sessionStorage.setItem(
        "pending_buy_now",
        JSON.stringify({
          type: "ADD_TO_CART",
          productId,
          quantity: qty,
          price: product.price,
          name: product.title || (product as any).name,
          storeSlug: resolvedStoreSlug,

          productSlug: (product as any).slug,
        })
      );
      toast.error("Please log in to add items to your cart", { id: "login-to-add" });
      const currentUrl = pathname || (resolvedStoreSlug !== "default" ? `/${resolvedStoreSlug}/product/${product.slug || productId}` : `/product/${productId}`);
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
      return;
    }

    // 4. Multi-Store Cart Isolation Check
    const currentActive = useProductStore.getState().activeStoreSlug;
    if (
      currentActive &&
      resolvedStoreSlug !== "default" &&
      currentActive.toLowerCase() !== resolvedStoreSlug.toLowerCase()
    ) {
      const otherStoreCount = useProductStore.getState().getStoreQuantity(currentActive);
      if (otherStoreCount > 0) {
        const confirmed = window.confirm(
          `Your cart contains items from another store (${currentActive}).\n\nClear your current cart and continue with ${resolvedStoreSlug}?`
        );
        if (!confirmed) {
          return;
        }
        useProductStore.getState().clearStoreCart(currentActive);
      }
    }

    // 5. API Request with Button State & Race Condition Prevention
    setButtonState("adding");

    try {
      const targetStoreSlug = resolvedStoreSlug !== "default" ? resolvedStoreSlug : undefined;
      const res = await cartApi.updateCart(
        {
          productId,
          quantity: qty,
          price: product.price,
          name: product.title || (product as any).name,
          storeSlug: targetStoreSlug,
        },
        targetStoreSlug
      );

      if (res.ok) {
        addToCart({
          id: productId,
          title: product.title || (product as any).name || "Product",
          price: Number(product.price) || 0,
          image: product.mainImage || "/product_placeholder.jpg",
          slug: (product as any).slug,
          attributes: (product as any).attributes,
          parentProductId: (product as any).parentProductId,
          amount: qty,
          storeSlug: resolvedStoreSlug,
        }, resolvedStoreSlug);
        calculateTotals(resolvedStoreSlug);

        setButtonState("added");
        toast.success(`${qty}x ${product.title?.slice(0, 24) || "Item"} added to cart!`);

        setTimeout(() => {
          setButtonState("idle");
        }, 2000);
      } else {
        setButtonState("idle");
        if (NEEDS_VARIANT.test(res.error || "")) {
          // A card for a product with sizes/colours: the choice is made on its page
          toast("Choose a size or colour first", { id: "choose-variant" });
          const prefix = resolvedStoreSlug !== "default" ? `/${resolvedStoreSlug}` : "";
          router.push(`${prefix}/product/${(product as any).slug || productId}`);
        } else if (res.status !== 401) {
          toast.error(res.error || "Failed to add product to cart");
        }
      }
    } catch (err: any) {
      setButtonState("idle");
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  const isAdding = buttonState === "adding";
  const isAdded = buttonState === "added";

  return (
    <button
      onClick={handleAddToCart}
      disabled={isAdding || disabled}
      className={`flex-1 inline-flex items-center justify-center ${compact ? "gap-1.5 py-2 px-2 text-xs whitespace-nowrap" : "gap-2 py-3 px-6 text-sm"} rounded-lg disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all duration-150 ${
        isAdded
          ? "bg-[#10B981] text-white border border-[#10B981]"
          : isAdding
          ? "bg-[var(--hover-bg)] text-[var(--text-secondary)] border border-[var(--border-color)] cursor-not-allowed"
          : "bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] text-[var(--text-primary)] border border-[var(--border-input)]"
      }`}
    >
      {isAdding ? (
        <>
          <FiLoader className="text-sm animate-spin" />
          <span>Adding...</span>
        </>
      ) : isAdded ? (
        <>
          <FiCheck className="text-sm" />
          <span>Added to Cart</span>
        </>
      ) : (
        <>
          <FiShoppingCart className="text-sm" />
          <span>Add to Cart</span>
        </>
      )}
    </button>
  );
};

export default AddToCartSingleProductBtn;
