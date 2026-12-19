"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useProductStore } from "@/app/_zustand/store";
import toast from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toCartItems } from "@/lib/cartItems";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { FiLock, FiAlertCircle, FiLoader, FiPackage } from "react-icons/fi";
import QuantityInputCart from "@/components/QuantityInputCart";
import { sanitize } from "@/lib/sanitize";
import cartApi from "@/lib/cartApi";
import { formatAttributes } from "@/lib/variants";
import { readCharges } from "@/lib/charges";
import { handleUnauthorized } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import { buildCheckoutUrl, buildStoreUrl, buildCartUrl } from "@/lib/storeUrl";

type CartState = "loading" | "empty" | "loaded" | "unauthorized" | "error";

export const CartModule = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeContext = useStore();
  const urlStoreSlug = searchParams?.get("store") || null;
  const activeStoreSlug = urlStoreSlug || storeContext?.storeSlug || null;

  const { status } = useSession();
  const {
    products,
    removeFromCart,
    calculateTotals,
    total,
    setCartItems,
    getStoreProducts,
    getStoreTotal,
  } = useProductStore();

  const [cartState, setCartState] = useState<CartState>("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const displayedProducts = activeStoreSlug ? getStoreProducts(activeStoreSlug) : products;
  const displayedTotal = activeStoreSlug ? getStoreTotal(activeStoreSlug) : total;
  // Delivery, GST and the total come from the server's cart, which is what gets charged
  const [serverCart, setServerCart] = useState<any>(null);
  const charges = readCharges(serverCart);
  const payable =
    charges.shipping !== undefined && Number(serverCart?.total) > 0 ? Number(serverCart.total) : displayedTotal;
  useEffect(() => {
    const onCart = (e: Event) => setServerCart((e as CustomEvent).detail || null);
    window.addEventListener("cart:server", onCart);
    return () => window.removeEventListener("cart:server", onCart);
  }, []);

  const fetchServerCart = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const isLoggedIn = status === "authenticated" || !!token;

    if (!isLoggedIn) {
      setCartState("unauthorized");
      return;
    }

    try {
      setCartState("loading");
      setErrorMessage("");

      const res = await cartApi.fetchCart(activeStoreSlug);

      if (res.status === 401) {
        setCartState("unauthorized");
        return;
      }

      if (!res.ok) {
        setCartState("error");
        setErrorMessage(res.error || "Failed to load cart");
        return;
      }

      setServerCart(res.cart);
      const items = res.cart?.items;
      if (!items || !Array.isArray(items) || items.length === 0) {
        if (activeStoreSlug) {
          useProductStore.getState().clearStoreCart(activeStoreSlug);
        }
        setCartState("empty");
        return;
      }

      const mapped = await toCartItems(items, activeStoreSlug);

      setCartItems(mapped, activeStoreSlug || undefined);
      setCartState("loaded");
    } catch (err: any) {
      console.error("CartModule.fetchServerCart error:", err);
      setCartState("error");
      setErrorMessage("Network error while connecting to cart service");
    }
  }, [setCartItems, status, activeStoreSlug]);

  useEffect(() => {
    if (activeStoreSlug) {
      useProductStore.getState().setActiveStoreSlug(activeStoreSlug);
    }
    if (status !== "loading") {
      fetchServerCart();
    }
  }, [fetchServerCart, status, activeStoreSlug]);

  const handleProceedToCheckout = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const isLoggedIn = status === "authenticated" || !!token;

    const checkoutUrl = buildCheckoutUrl(activeStoreSlug || undefined);

    if (!isLoggedIn) {
      toast.error("Please log in to proceed to checkout");
      router.push(`/login?redirect=${encodeURIComponent(checkoutUrl)}`);
      return;
    }

    if (displayedProducts.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    // Validate cart items before navigation
    const invalidItem = displayedProducts.find(
      (p) => !p.id || isNaN(p.amount) || p.amount <= 0 || isNaN(p.price) || p.price < 0
    );

    if (invalidItem) {
      toast.error("Cart contains invalid items. Please review your cart before proceeding.");
      return;
    }

    router.push(checkoutUrl);
  };

  const handleRemoveItem = async (id: string) => {
    const item = displayedProducts.find((p) => p.id === id) || products.find((p) => p.id === id);
    if (!item) return;

    try {
      const targetSlug = activeStoreSlug || item.storeSlug || undefined;
      const res = await cartApi.updateCart(
        {
          productId: item.id,
          quantity: 0,
          price: String(item.price),
          name: item.title,
          storeSlug: targetSlug,
        },
        targetSlug
      );

      if (res.ok) {
        setServerCart(res.cart);
        removeFromCart(id, targetSlug);
        calculateTotals(targetSlug);
        toast.success("Product removed from the cart");
        const remaining = activeStoreSlug ? getStoreProducts(activeStoreSlug) : products;
        if (remaining.length === 0) {
          setCartState("empty");
        }
      } else if (res.status === 401) {
        handleUnauthorized(buildCartUrl(activeStoreSlug));
      } else {
        toast.error(res.error || "Failed to remove product from cart");
      }
    } catch {
      toast.error("Network error removing item from cart");
    }
  };

  // State: Loading
  if (cartState === "loading") {
    return (
      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-12 text-center max-w-lg mx-auto shadow-sm my-8">
        <div className="w-10 h-10 border-4 border-[var(--border-color)] border-t-[var(--btn-primary)] rounded-full animate-spin mx-auto mb-4" />
        <h3 className="text-lg font-bold text-[var(--text-primary)]">Loading cart...</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Retrieving latest items from server</p>
      </div>
    );
  }

  // State: Unauthorized
  if (cartState === "unauthorized") {
    const loginRedirect = `/login?redirect=${encodeURIComponent(buildCartUrl(activeStoreSlug))}`;
    return (
      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-12 text-center max-w-lg mx-auto shadow-sm my-8">
        <div className="w-16 h-16 rounded-full bg-[#FEF2F2] flex items-center justify-center mx-auto mb-4 text-[#DC2626]">
          <FiLock className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Sign in to see your cart</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-6">Please log in to view and manage your shopping cart.</p>
        <Link
          href={loginRedirect}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-medium text-sm transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // State: API Error
  if (cartState === "error") {
    return (
      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-12 text-center max-w-lg mx-auto shadow-sm my-8">
        <div className="w-16 h-16 rounded-full bg-[#FEF2F2] flex items-center justify-center mx-auto mb-4 text-[#DC2626]">
          <FiAlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Unable to Load Cart</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-6">{errorMessage || "Something went wrong while fetching your cart."}</p>
        <button
          onClick={fetchServerCart}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-medium text-sm transition-colors cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  // State: Empty Cart (Confirmed by API with 0 items)
  if (cartState === "empty" || displayedProducts.length === 0) {
    const continueShoppingHref = activeStoreSlug ? buildStoreUrl(activeStoreSlug) : "/shop";
    return (
      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-12 text-center max-w-lg mx-auto shadow-sm my-8">
        <div className="w-16 h-16 rounded-full bg-[var(--hover-bg)] flex items-center justify-center mx-auto mb-4 text-[var(--text-secondary)]">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Your cart is empty</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-6">Looks like you haven&apos;t added any products to your cart yet.</p>
        <Link
          href={continueShoppingHref}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-medium text-sm transition-colors"
        >
          {activeStoreSlug ? "Return to Store" : "Start Shopping"}
        </Link>
      </div>
    );
  }

  const continueShoppingHref = activeStoreSlug ? buildStoreUrl(activeStoreSlug) : "/shop";

  return (
    <div className="mt-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-8">
      {/* Product List */}
      <section aria-labelledby="cart-heading" className="lg:col-span-8">
        <h2 id="cart-heading" className="sr-only">
          Items in your shopping cart
        </h2>

        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] overflow-hidden shadow-sm">
          <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Cart Items ({displayedProducts.reduce((acc, p) => acc + p.amount, 0)})
            </h2>
            {activeStoreSlug && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                Store: {activeStoreSlug}
              </span>
            )}
          </div>

          <ul role="list" className="divide-y divide-[var(--border-color)]">
            {displayedProducts.map((product) => {
              const itemStore = (product as any).storeSlug || activeStoreSlug;
              // A variant has no page of its own; without its parent's address, go to the store
              const itemPrefix = itemStore && itemStore !== "default" ? `/${itemStore}` : "";
              const itemHref = product.slug || !product.attributes
                ? `${itemPrefix}/product/${product.slug || product.id}`
                : itemPrefix || "/";
              const variantLabel = formatAttributes(product.attributes);

              return (
                <li key={product.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-2 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {product?.image && !product.image.includes("product_placeholder.jpg") ? (
                      <Image
                        width={112}
                        height={112}
                        src={
                          product.image.startsWith("http") || product.image.startsWith("blob:")
                            ? product.image
                            : `/${product.image.replace(/^\/+/, "")}`
                        }
                        alt={product.title || "Product image"}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-center">
                        <FiPackage className="w-8 h-8 text-[var(--text-muted)]" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--text-primary)] hover:underline transition-colors line-clamp-1">
                          <Link href={itemHref}>
                            {sanitize(product.title)}
                          </Link>
                        </h3>
                        {variantLabel && (
                          <p className="text-xs font-medium text-[var(--text-secondary)] mt-0.5">{variantLabel}</p>
                        )}
                        <p className="text-lg font-bold text-[var(--text-primary)] mt-1">
                          ₹{Number(product.price || 0).toLocaleString()}
                        </p>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(product.id)}
                        type="button"
                        className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] rounded-lg transition-colors"
                        title="Remove item"
                      >
                        <span className="sr-only">Remove</span>
                        <FaXmark className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <QuantityInputCart product={product} />

                      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                        <FaCheck className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>In Stock</span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Order summary */}
      <section
        aria-labelledby="summary-heading"
        className="mt-8 lg:mt-0 lg:col-span-4 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 shadow-sm sticky top-24"
      >
        <h2 id="summary-heading" className="text-lg font-bold text-[var(--text-primary)] border-b border-[var(--border-color)] pb-4">
          Order Summary
        </h2>

        <dl className="mt-6 space-y-4 text-sm">
          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <dt>Subtotal</dt>
            <dd className="font-semibold text-[var(--text-primary)]">₹{Number(displayedTotal).toLocaleString()}</dd>
          </div>
          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <dt>Delivery</dt>
            <dd className="font-semibold text-[var(--text-primary)]">
              {charges.shipping ? `₹${charges.shipping.toLocaleString()}` : "Free"}
            </dd>
          </div>
          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <dt>GST</dt>
            <dd className="font-semibold text-[var(--text-primary)]">
              {charges.tax ? `₹${charges.tax.toLocaleString()} (included)` : "Included in price"}
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4 text-base">
            <dt className="font-bold text-[var(--text-primary)]">Total</dt>
            <dd className="font-extrabold text-xl text-[var(--text-primary)]">
              ₹{Number(payable).toLocaleString()}
            </dd>
          </div>
        </dl>

        <div className="mt-6">
          <button
            type="button"
            onClick={handleProceedToCheckout}
            className="flex items-center justify-center w-full py-3.5 px-6 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-semibold text-sm transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--btn-primary)] focus:ring-offset-2 cursor-pointer"
          >
            Proceed to Checkout
          </button>
          <Link
            href={continueShoppingHref}
            className="mt-3 flex items-center justify-center w-full py-3 px-6 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] border border-[var(--border-input)] text-[var(--text-primary)] font-medium text-sm transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    </div>
  );
};
