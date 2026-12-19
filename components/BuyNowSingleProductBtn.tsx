// *********************
// Role of the component: Buy Now button that adds product to the cart and redirects to checkout
// Name of the component: BuyNowSingleProductBtn.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme (#2563EB)
// *********************

"use client";
import React, { useState } from "react";
import { useProductStore } from "@/app/_zustand/store";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FiArrowRight, FiLoader } from "react-icons/fi";
import cartApi from "@/lib/cartApi";
import { NEEDS_VARIANT } from "@/lib/variants";
import { buildCheckoutUrl } from "@/lib/storeUrl";

const BuyNowSingleProductBtn = ({
  product,
  quantityCount,
  storeSlug,
  compact,
  disabled,
}: SingleProductBtnProps) => {
  const router = useRouter();
  const { status } = useSession();
  const { addToCart, calculateTotals } = useProductStore();
  const [btnState, setBtnState] = useState<"idle" | "processing" | "redirecting">("idle");

  const pickSlug = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : "");
  const resolvedStoreSlug = pickSlug(storeSlug) || pickSlug((product as any)?.storeSlug) || pickSlug((product as any)?.sellerSlug) || "default";
  const checkoutDest = buildCheckoutUrl(resolvedStoreSlug !== "default" ? resolvedStoreSlug : null);

  const handleBuyNow = async () => {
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
      // Save pending Buy Now action so login can restore it and proceed directly to checkout
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          "pending_buy_now",
          JSON.stringify({
            type: "BUY_NOW",
            productId,
            quantity: qty,
            price: product.price,
            name: product.title || (product as any).name,
            storeSlug: resolvedStoreSlug,

            productSlug: (product as any).slug,
          })
        );
      }
      toast.error("Please log in to complete your purchase");
      router.push(`/login?redirect=${encodeURIComponent(checkoutDest)}`);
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
          `Your cart contains items from another store (${currentActive}).\n\nClear your current cart and proceed with Buy Now for ${resolvedStoreSlug}?`
        );
        if (!confirmed) {
          return;
        }
        useProductStore.getState().clearStoreCart(currentActive);
      }
    }

    // 5. Authenticated Buy Now Flow
    setBtnState("processing");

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

        setBtnState("redirecting");
        toast.success("Proceeding to checkout...");
        router.push(checkoutDest);
      } else {
        setBtnState("idle");
        if (NEEDS_VARIANT.test(res.error || "")) {
          // A card for a product with sizes/colours: the choice is made on its page
          toast("Choose a size or colour first", { id: "choose-variant" });
          const prefix = resolvedStoreSlug !== "default" ? `/${resolvedStoreSlug}` : "";
          router.push(`${prefix}/product/${(product as any).slug || productId}`);
        } else if (res.status !== 401) {
          toast.error(res.error || "Failed to process Buy Now request");
        }
      }
    } catch (err: any) {
      setBtnState("idle");
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  const isBusy = btnState !== "idle";

  return (
    <button
      onClick={handleBuyNow}
      disabled={isBusy || disabled}
      className={`flex-1 inline-flex items-center justify-center ${compact ? "gap-1.5 py-2 px-2 text-xs whitespace-nowrap" : "gap-2 py-3 px-6 text-sm"} rounded-lg disabled:opacity-50 disabled:cursor-not-allowed text-[var(--btn-primary-text)] font-semibold transition-all duration-150 ${
        isBusy
          ? "bg-[var(--btn-primary-hover)] cursor-not-allowed opacity-90"
          : "bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)]"
      }`}
    >
      {btnState === "processing" ? (
        <>
          <FiLoader className="text-sm animate-spin" />
          <span>Processing...</span>
        </>
      ) : btnState === "redirecting" ? (
        <>
          <FiLoader className="text-sm animate-spin" />
          <span>Proceeding to Checkout...</span>
        </>
      ) : (
        <>
          <span>Buy Now</span>
          <FiArrowRight className="text-sm" />
        </>
      )}
    </button>
  );
};

export default BuyNowSingleProductBtn;
