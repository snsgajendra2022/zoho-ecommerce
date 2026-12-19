"use client";

// Seller product form: the product's GST rate, HSN code and delivery charge.
import React from "react";
import { FiPercent } from "react-icons/fi";
import { GST_RATES, gstIncluded } from "@/lib/charges";

export interface TaxForm {
  gstRate: string;
  hsnCode: string;
  chargeDelivery: boolean;
  shippingFee: string;
}

export const EMPTY_TAX_FORM: TaxForm = { gstRate: "", hsnCode: "", chargeDelivery: false, shippingFee: "" };

/** A loaded product's values. */
export const taxFormFromItem = (item: any): TaxForm => ({
  gstRate: item?.gstRate != null ? String(item.gstRate) : "",
  hsnCode: String(item?.hsnCode || ""),
  chargeDelivery: Number(item?.shippingFee) > 0,
  shippingFee: Number(item?.shippingFee) > 0 ? String(item.shippingFee) : "",
});

/** The fields to send with POST/PUT /items. */
export const taxPayload = (form: TaxForm) => ({
  gstRate: form.gstRate === "" ? undefined : Number(form.gstRate),
  hsnCode: form.hsnCode,
  shippingFee: form.chargeDelivery ? Number(form.shippingFee) || 0 : 0,
});

/** True when the server still has what was sent. */
export const taxWasKept = (saved: any, form: TaxForm) => {
  const sent = taxPayload(form);
  return (
    Number(saved?.shippingFee ?? NaN) === sent.shippingFee &&
    (sent.gstRate === undefined || Number(saved?.gstRate ?? NaN) === sent.gstRate)
  );
};

export const TAX_NOT_SAVED = "The server does not save GST or delivery charge yet, so customers will not see them.";

const input =
  "w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white";

export default function TaxFields({
  value,
  price,
  onChange,
}: {
  value: TaxForm;
  price: number;
  onChange: (value: TaxForm) => void;
}) {
  const set = (patch: Partial<TaxForm>) => onChange({ ...value, ...patch });
  const tax = gstIncluded(price || 0, Number(value.gstRate) || 0);
  return (
    <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#F5F5F5]">
        <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
          <FiPercent className="text-sm" />
        </span>
        <h2 className="text-sm font-bold text-[#111B3C]">GST & Delivery</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-xs font-bold text-[#111B3C] space-y-1.5 block">
          <span>GST % *</span>
          <select className={input} value={value.gstRate} onChange={(e) => set({ gstRate: e.target.value })}>
            <option value="">Select GST rate</option>
            {GST_RATES.map((rate) => (
              <option key={rate} value={String(rate)}>
                {rate}%
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold text-[#111B3C] space-y-1.5 block">
          <span>HSN code (optional)</span>
          <input className={input} inputMode="numeric" maxLength={8} value={value.hsnCode} placeholder="e.g. 6404"
            onChange={(e) => set({ hsnCode: e.target.value.replace(/\D/g, "") })} />
        </label>
      </div>
      <p className="text-[11px] text-[#737B8C] mt-2">
        The product price already includes GST.
        {tax > 0 && ` GST inside this price: ₹${tax.toLocaleString("en-IN")}.`}
      </p>

      <div className="mt-5">
        <span className="text-xs font-bold text-[#111B3C] block mb-2">Delivery charge</span>
        <div className="flex gap-5 text-sm text-[#111B3C]">
          {[false, true].map((charged) => (
            <label key={String(charged)} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="product-delivery" checked={value.chargeDelivery === charged}
                onChange={() => set({ chargeDelivery: charged })} />
              {charged ? "Charge" : "Free delivery"}
            </label>
          ))}
        </div>
        {value.chargeDelivery && (
          <input type="number" min="1" aria-label="Delivery charge in rupees" placeholder="Delivery charge (₹)"
            className={`${input} mt-3 sm:w-1/2`} value={value.shippingFee}
            onChange={(e) => set({ shippingFee: e.target.value })} />
        )}
      </div>
    </div>
  );
}
