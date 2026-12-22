"use client";

import React, { useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { FiArrowLeft, FiPrinter } from "react-icons/fi";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import { formatPrice } from "@/lib/money";
import { formatAttributes } from "@/lib/variants";
import ChargeLines from "@/components/ChargeLines";

/** Plain text for a party or address object, whatever fields the backend filled. */
function lines(value: any): string[] {
  if (!value) return [];
  if (typeof value === "string") return [value];
  const street = [value.address1, value.address2].filter(Boolean).join(", ");
  const place = [value.city, value.state, value.postalCode, value.country].filter(Boolean).join(", ");
  return [value.storeName || value.toName || value.name, street, place, value.email, value.phone].filter(Boolean);
}

export default function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const [invoice, setInvoice] = useState<any>(null);
  const [message, setMessage] = useState("Loading invoice...");

  useEffect(() => {
    (async () => {
      const seller = new URLSearchParams(window.location.search).get("as") === "seller";
      // A request cut short by a page refresh comes back as 503; try again a couple of times
      let res = await apiClient.get(`/orders/${encodeURIComponent(id)}/invoice`, {
        authType: seller ? "seller" : "customer",
      });
      for (let retry = 0; retry < 2 && res.status === 503; retry++) {
        await new Promise((r) => setTimeout(r, 1500));
        res = await apiClient.get(`/orders/${encodeURIComponent(id)}/invoice`, {
          authType: seller ? "seller" : "customer",
        });
      }
      if (!res.ok) {
        setMessage(await apiError(res, "This invoice could not be loaded."));
        return;
      }
      const json = await res.json().catch(() => null);
      const data = json?.data?.invoice || json?.data?.bill;
      if (data) setInvoice(data);
      else setMessage("This invoice could not be loaded.");
    })();
  }, [id]);

  // Old /invoice/{id} links move to /{storeSlug}/invoice/{id}
  useEffect(() => {
    const slug = invoice?.seller?.slug;
    if (slug && pathname?.startsWith("/invoice/")) router.replace(`/${slug}/invoice/${id}${window.location.search}`);
  }, [invoice, pathname, id, router]);

  // The tab title is also the default PDF file name
  useEffect(() => {
    if (!invoice) return;
    document.title = [`Invoice ${invoice.billNo || invoice.orderId}`, invoice.seller?.storeName].filter(Boolean).join(" - ");
  }, [invoice]);

  if (!invoice) {
    return <main className="max-w-3xl mx-auto px-4 py-16 text-center text-sm">{message}</main>;
  }

  const party = (title: string, value: any) => (
    <div>
      <h2 className="text-xs font-bold uppercase text-gray-500 mb-1">{title}</h2>
      {lines(value).map((line, i) => (
        <p key={i} className={i === 0 ? "font-semibold" : ""}>{line}</p>
      ))}
    </div>
  );

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="flex justify-between gap-3 mb-5 print:hidden">
        <button type="button" onClick={() => router.back()} className="flex items-center gap-1.5 text-sm font-semibold">
          <FiArrowLeft /> Back
        </button>
        <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold">
          <FiPrinter /> Print / Save PDF
        </button>
      </div>

      <div className="bg-white text-black border border-gray-200 rounded-2xl p-6 space-y-6 text-sm">
        <div className="flex flex-wrap justify-between gap-3">
          <h1 className="text-xl font-bold">Invoice {invoice.billNo || invoice.invoiceId}</h1>
          <div className="text-right text-xs text-gray-600">
            <p>Order #{invoice.orderId}</p>
            {invoice.invoiceDate && <p>{String(invoice.invoiceDate).slice(0, 10)}</p>}
            {invoice.status && <p className="uppercase font-bold">{invoice.status}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            {party("Seller", invoice.seller)}
            {invoice.seller?.gstin && <p className="text-xs">GSTIN: {invoice.seller.gstin}</p>}
          </div>
          {party("Customer", invoice.customer)}
          {party("Ship to", invoice.shippingAddress)}
        </div>

        <table className="w-full">
          <thead>
            <tr className="text-xs uppercase text-gray-500 border-b border-gray-200">
              <th className="text-left py-2">Item</th>
              <th className="text-right py-2">Qty</th>
              <th className="text-right py-2">Price</th>
              <th className="text-right py-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.items || []).map((item: any, idx: number) => (
              <tr key={item.orderItemSeqId || idx} className="border-b border-gray-200">
                <td className="py-2">
                  {item.name || item.productId}
                  {(item.hsnCode || item.gstRate != null) && (
                    <span className="block text-[11px] opacity-70">
                      {[item.hsnCode && `HSN ${item.hsnCode}`, item.gstRate != null && `GST ${item.gstRate}%`].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  {formatAttributes(item.attributes) && (
                    <span className="block text-[11px] opacity-70">{formatAttributes(item.attributes)}</span>
                  )}
                </td>
                <td className="py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">{formatPrice(item.price ?? item.unitPrice)}</td>
                <td className="py-2 text-right">{formatPrice(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto w-56 space-y-1">
          <p className="flex justify-between"><span>Subtotal</span><span>{formatPrice(invoice.subtotal)}</span></p>
          <ChargeLines source={invoice} always />
          <p className="flex justify-between text-base font-black"><span>Total</span><span>{formatPrice(invoice.total)}</span></p>
        </div>
      </div>
    </main>
  );
}
