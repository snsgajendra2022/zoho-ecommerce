"use client";

// Store profile card: the seller's GST number, printed on invoices.
import React from "react";
import { FiFileText } from "react-icons/fi";

export default function GstinCard({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 sm:p-8 shadow-xs">
      <h2 className="text-base font-bold text-[#111B3C] flex items-center gap-2 pb-4 mb-5 border-b border-[#E5E8EF]">
        <FiFileText className="text-sm" />
        <span>GST Number</span>
      </h2>
      <label className="text-xs font-bold text-[#111B3C] space-y-1.5 block">
        <span>GSTIN (optional, shown on invoices)</span>
        <input
          className="w-full px-4 h-10 text-sm font-mono uppercase rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white disabled:opacity-50"
          maxLength={15}
          disabled={disabled}
          value={value}
          placeholder="08ABCDE1234F1Z5"
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}
