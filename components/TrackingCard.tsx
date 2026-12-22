"use client";

// Seller's courier details for a shipped order.
import React from "react";
import { FiLink } from "react-icons/fi";
import { safeTrackingUrl, type Tracking } from "@/lib/tracking";

const input =
  "w-full px-3.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white";

export default function TrackingCard({
  value,
  onChange,
  onSave,
  saving,
}: {
  value: Tracking;
  onChange: (value: Tracking) => void;
  onSave: () => void;
  saving?: boolean;
}) {
  const link = safeTrackingUrl(value.trackingUrl);
  const field = (key: keyof Tracking, label: string, placeholder: string) => (
    <label className="block text-xs font-bold text-[#111B3C] space-y-1.5">
      <span>{label}</span>
      <input className={input} value={value[key]} placeholder={placeholder}
        onChange={(e) => onChange({ ...value, [key]: e.target.value })} />
    </label>
  );
  return (
    <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-3">
      <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
        <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
          <FiLink className="text-sm" />
        </span>
        <h3 className="text-sm font-bold text-[#111B3C]">Shipment Tracking</h3>
      </div>
      {field("trackingUrl", "Tracking link", "https://...")}
      {field("courierName", "Courier (optional)", "e.g. Delhivery")}
      {field("trackingNumber", "Tracking number (optional)", "")}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="block text-[11px] font-bold text-[#FF6B35] hover:underline">
          Open link to check it
        </a>
      )}
      <button type="button" onClick={onSave} disabled={saving}
        className="w-full py-2.5 text-xs font-bold rounded-xl bg-[#111B3C] text-white disabled:opacity-50 cursor-pointer">
        Save tracking link
      </button>
      <p className="text-[11px] text-[#737B8C]">The customer sees a Track Order button that opens this link.</p>
    </div>
  );
}
