"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FiArrowLeft, FiPrinter } from "react-icons/fi";
import apiClient, { getAuthToken, handleUnauthorized } from "@/lib/api";
import { formatPrice } from "@/lib/money";
import { formatAttributes } from "@/lib/variants";
import ChargeLines from "@/components/ChargeLines";
import TrackButton from "@/components/TrackButton";
import OrderFeedbackSection from "@/components/OrderFeedbackSection";

function isDeliveredOrCompleted(status: unknown): boolean {
  const s = String(status || "").trim().toUpperCase();
  return (
    s === "DELIVERED" ||
    s === "COMPLETED" ||
    s === "ORDER_COMPLETED" ||
    s.includes("DELIVERED") ||
    s.includes("COMPLETED")
  );
}

export default function OrderDetailsPage() {
  const params = useParams<{ id: string; storeSlug?: string }>();
  const id = String(params?.id || "");
  const storeSlug = params?.storeSlug ? String(params.storeSlug) : "";
  const ordersHref = storeSlug ? `/${storeSlug}/orders` : "/orders";
  const detailsPath = storeSlug ? `/${storeSlug}/orders/details/${id}` : `/orders/details/${id}`;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!getAuthToken()) {
      handleUnauthorized(detailsPath);
      return;
    }
    (async () => {
      setIsLoading(true);
      setMessage(null);
      try {
        const res = await apiClient.get(`/orders/${encodeURIComponent(id)}`, {
          redirectOn401: false,
        });
        if (res.status === 401) {
          handleUnauthorized(detailsPath);
          return;
        }
        const json = res.ok ? await res.json().catch(() => null) : null;
        const data = json?.data?.order || json?.order;
        if (data) {
          setOrder(data);
        } else {
          setMessage("This order could not be loaded.");
        }
      } catch {
        setMessage("This order could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id, detailsPath]);

  if (isLoading) {
    return (
      <main aria-busy="true" aria-label="Loading order details" className="max-w-3xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
        <div className="h-6 w-40 rounded bg-[var(--border-color)] animate-pulse motion-reduce:animate-none" />
        <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl p-6 space-y-5 animate-pulse motion-reduce:animate-none">
          <div className="flex justify-between">
            <div className="h-6 w-44 rounded bg-[var(--border-color)]" />
            <div className="h-6 w-24 rounded-full bg-[var(--border-color)]" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-[var(--border-color)]" />
            <div className="h-4 w-64 rounded bg-[var(--border-color)]" />
          </div>
          <div className="h-32 w-full rounded-xl bg-[var(--border-color)]" />
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[var(--text-secondary)]">
        {message || "This order could not be loaded."}
      </main>
    );
  }

  const address = [order.shipAddress1, order.shipAddress2, order.shipCity, order.shipPostalCode, order.shipCountry]
    .filter(Boolean)
    .join(", ");

  const invoiceHref = storeSlug ? `/${storeSlug}/invoice/${order.orderId}` : `/invoice/${order.orderId}`;
  const showFeedback = isDeliveredOrCompleted(order.status);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="flex items-center justify-between gap-3 mb-5 print:hidden">
        <Link href={ordersHref} className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
          <FiArrowLeft /> My Orders
        </Link>
        <Link href={invoiceHref} className="ml-auto text-xs font-bold underline text-[var(--text-primary)]">
          View invoice
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold"
        >
          <FiPrinter /> Print / Save PDF
        </button>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl p-6 space-y-6 text-sm text-[var(--text-primary)]">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Order #{order.orderId}</h1>
            {order.orderDate && <p className="text-xs text-[var(--text-secondary)] mt-1">{new Date(order.orderDate).toLocaleString("en-IN")}</p>}
          </div>
          {order.status && <span className="self-start text-xs font-bold uppercase border border-[var(--border-color)] rounded-full px-3 py-1">{order.status}</span>}
        </div>

        <TrackButton order={order} />

        <div>
          <h2 className="text-xs font-bold uppercase text-[var(--text-secondary)] mb-1">Deliver to</h2>
          <p className="font-semibold">{order.shipToName || order.customerName}</p>
          <p>{address}</p>
          <p className="text-[var(--text-secondary)]">{order.email}</p>
        </div>

        <table className="w-full">
          <thead>
            <tr className="text-xs uppercase text-[var(--text-secondary)] border-b border-[var(--border-color)]">
              <th className="text-left py-2">Item</th>
              <th className="text-right py-2">Qty</th>
              <th className="text-right py-2">Price</th>
              <th className="text-right py-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map((item: any, idx: number) => (
              <tr key={item.orderItemSeqId || idx} className="border-b border-[var(--border-color)]">
                <td className="py-2">
                  {item.name || item.productId}
                  {formatAttributes(item.attributes) && (
                    <span className="block text-[11px] opacity-70">{formatAttributes(item.attributes)}</span>
                  )}
                </td>
                <td className="py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">{formatPrice(item.price)}</td>
                <td className="py-2 text-right">{formatPrice(Number(item.price) * Number(item.quantity))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ChargeLines source={order} always />
        <p className="flex justify-between text-base font-black">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </p>
      </div>

      {showFeedback && (
        <OrderFeedbackSection
          orderId={String(order.orderId || id)}
          redirectPath={detailsPath}
        />
      )}
    </main>
  );
}
