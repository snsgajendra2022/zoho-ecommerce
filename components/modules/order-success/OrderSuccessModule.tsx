"use client";
import { formatPrice } from "@/lib/money";
import { formatAttributes } from "@/lib/variants";
import ChargeLines from "@/components/ChargeLines";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { buildStoreUrl } from "@/lib/storeUrl";
import { useStore } from "@/context/StoreContext";
import { getStoreOrderSuccess, StorePlacedOrderData } from "@/lib/storefrontApi";
import { FiCheck, FiLoader, FiPackage, FiMapPin, FiCalendar, FiCreditCard } from "react-icons/fi";

interface OrderSuccessModuleProps {
  orderId?: string;
  storeSlug?: string;
}

export const OrderSuccessModule = ({
  orderId: propOrderId,
  storeSlug: propStoreSlug,
}: OrderSuccessModuleProps) => {
  const searchParams = useSearchParams();
  const storeContext = useStore();

  const orderId = propOrderId || searchParams?.get("orderId") || "";
  const storeSlug = propStoreSlug || searchParams?.get("store") || storeContext?.storeSlug || "";
  const [copied, setCopied] = useState(false);
  const [orderDetails, setOrderDetails] = useState<StorePlacedOrderData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(orderId && storeSlug));
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId || !storeSlug) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setLoadError(null);

    getStoreOrderSuccess(storeSlug, orderId)
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && res.order) {
          setOrderDetails(res.order);
        } else if (res.status === 401) {
          setLoadError("Please sign in to view complete order details.");
        } else {
          setLoadError(res.error || null);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Failed to load store order confirmation:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [storeSlug, orderId]);

  const handleCopyOrderId = () => {
    if (orderId) {
      navigator.clipboard.writeText(orderId);
      setCopied(true);
      toast.success("Order ID copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const continueShoppingHref = storeSlug ? buildStoreUrl(storeSlug) : "/shop";
  const storeDisplayName = storeContext?.storeName || storeSlug;

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)]">
      <div className="max-w-2xl w-full bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-8 sm:p-10 shadow-sm text-center">
        {/* Animated Checkmark Circle */}
        <div className="w-16 h-16 rounded-full bg-[var(--btn-primary)] text-[var(--btn-primary-text)] flex items-center justify-center mx-auto mb-6 shadow-md">
          <FiCheck className="w-8 h-8 stroke-[2.5]" />
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
          Order Confirmed
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Thank you for your order!
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-md mx-auto leading-relaxed">
          {storeSlug
            ? `Your order with ${storeDisplayName} has been successfully placed. You can see its status any time under My Orders.`
            : "Your order has been placed and is being processed. You can see its status any time under My Orders."}
        </p>

        {/* Order Reference Box */}
        {orderId ? (
          <div className="mt-8 p-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-between gap-3 text-left">
            <div>
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                Order Reference
              </span>
              <span className="text-sm font-mono font-bold text-[var(--text-primary)] break-all">
                #{orderId}
              </span>
            </div>
            <button
              onClick={handleCopyOrderId}
              type="button"
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border-color)] hover:border-[var(--btn-primary)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-all shrink-0 shadow-2xs cursor-pointer"
            >
              {copied ? "Copied!" : "Copy ID"}
            </button>
          </div>
        ) : (
          <div className="mt-8 p-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
            Your order reference will appear in your account and order notifications.
          </div>
        )}

        {/* Real Order Details from GET /storefront/{storeSlug}/order-success/{orderId} */}
        {isLoading ? (
          <div className="mt-6 p-6 rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--bg-primary)_50%,transparent)] text-center">
            <FiLoader className="w-5 h-5 animate-spin mx-auto text-[var(--text-secondary)] mb-2" />
            <p className="text-xs text-[var(--text-secondary)]">Loading confirmed order details from {storeDisplayName}...</p>
          </div>
        ) : orderDetails ? (
          <div className="mt-6 rounded-xl border border-[var(--border-color)] p-5 text-left bg-[var(--bg-surface)]">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3 flex items-center gap-2">
              <FiPackage className="text-sm" />
              Order Summary
            </h3>

            {/* Items */}
            {Array.isArray(orderDetails.items) && orderDetails.items.length > 0 && (
              <div className="divide-y divide-[var(--border-color)] mb-4">
                {orderDetails.items.map((item, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{item.name || item.productId}</p>
                      <p className="text-[var(--text-secondary)] text-[11px]">
                        {[formatAttributes((item as any).attributes), `Qty: ${item.quantity}`].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {formatPrice(Number(item.price) * Number(item.quantity))}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <ChargeLines source={orderDetails} always />

            {/* Total */}
            <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-sm font-bold text-[var(--text-primary)]">
              <span>Total Amount</span>
              <span className="font-mono text-base">{formatPrice(orderDetails.total)}</span>
            </div>

            {/* Shipping Address info if present */}
            {orderDetails.shippingAddress && (
              <div className="mt-4 pt-3 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                <p className="font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1.5">
                  <FiMapPin className="text-xs" /> Delivery Destination
                </p>
                <p>{orderDetails.shippingAddress.name || orderDetails.shippingAddress.toName}</p>
                <p>{orderDetails.shippingAddress.address1}</p>
                <p>
                  {orderDetails.shippingAddress.city},{" "}
                  {orderDetails.shippingAddress.state || orderDetails.shippingAddress.stateProvinceGeoId}{" "}
                  {orderDetails.shippingAddress.postalCode}
                </p>
              </div>
            )}
          </div>
        ) : loadError ? (
          <div className="mt-6 p-4 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] text-xs text-[#9A3412] text-left">
            {loadError}
          </div>
        ) : null}

        {/* Step-by-step progress cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <div className="p-3.5 rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--bg-primary)_50%,transparent)]">
            <div className="w-6 h-6 rounded-md bg-[var(--btn-primary)] text-[var(--btn-primary-text)] flex items-center justify-center text-xs font-bold mb-2">
              1
            </div>
            <h4 className="text-xs font-bold text-[var(--text-primary)]">Order Verification</h4>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
              Order registered with {storeDisplayName || "merchant"}.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--bg-primary)_50%,transparent)]">
            <div className="w-6 h-6 rounded-md bg-[color-mix(in_srgb,var(--btn-primary)_80%,transparent)] text-[var(--btn-primary-text)] flex items-center justify-center text-xs font-bold mb-2">
              2
            </div>
            <h4 className="text-xs font-bold text-[var(--text-primary)]">Fulfillment</h4>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
              Item verification and packaging.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--bg-primary)_50%,transparent)]">
            <div className="w-6 h-6 rounded-md bg-[color-mix(in_srgb,var(--btn-primary)_60%,transparent)] text-[var(--btn-primary-text)] flex items-center justify-center text-xs font-bold mb-2">
              3
            </div>
            <h4 className="text-xs font-bold text-[var(--text-primary)]">Delivery</h4>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
              Dispatched with live tracking info.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={continueShoppingHref}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold transition-all shadow-2xs text-center"
          >
            {storeSlug ? `Return to ${storeDisplayName}` : "Continue Shopping"}
          </Link>
          <Link href="/orders" className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-bold text-center">
            My Orders
          </Link>
          {orderId && (
            <Link href={storeSlug ? `/${storeSlug}/invoice/${orderId}` : `/invoice/${orderId}`} className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-bold text-center">
              View Invoice
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessModule;
