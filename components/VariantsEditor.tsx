"use client";

// Seller form card for size/colour variants.

import React from "react";
import toast from "react-hot-toast";
import { FiGrid, FiTrash2 } from "react-icons/fi";
import { generateRows, rowKey, type VariantDraft, type VariantRow } from "@/lib/variantDraft";

const input =
  "w-full px-3 py-2 text-xs rounded-lg border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white";

export default function VariantsEditor({
  draft,
  onChange,
  price,
  originalPrice,
  notice,
}: {
  draft: VariantDraft;
  onChange: (draft: VariantDraft) => void;
  /** Starting price and MRP for new rows */
  price: string;
  originalPrice: string;
  notice?: string;
}) {
  const setOption = (index: number, key: "name" | "values", value: string) =>
    onChange({ ...draft, options: draft.options.map((o, i) => (i === index ? { ...o, [key]: value } : o)) });

  const setRow = (index: number, patch: Partial<VariantRow>) =>
    onChange({ ...draft, rows: draft.rows.map((r, i) => (i === index ? { ...r, ...patch } : r)) });

  const create = () => {
    const rows = generateRows(draft, price, originalPrice);
    if (!rows.length) return toast.error("Type at least one option and its values, e.g. Size: 7, 8, 9");
    if (rows.length > 60) return toast.error("That makes more than 60 variants. Use fewer values.");
    onChange({ ...draft, rows });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#F5F5F5]">
        <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
          <FiGrid className="text-sm" />
        </span>
        <h2 className="text-sm font-bold text-[#111B3C]">Sizes & Colours</h2>
      </div>
      <p className="text-[11px] text-[#737B8C] mb-4">
        Leave empty if the product has only one version. With variants, each one has its own price and stock, and the
        single stock figure above is not used.
      </p>
      {notice && <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 rounded-lg p-2.5 mb-4">{notice}</p>}

      <div className="space-y-2">
        {draft.options.map((option, i) => (
          <div key={i} className="grid grid-cols-[120px_1fr] gap-2">
            <input aria-label={`Option ${i + 1} name`} className={input} value={option.name} placeholder="Size"
              onChange={(e) => setOption(i, "name", e.target.value)} />
            <input aria-label={`Option ${i + 1} values`} className={input} value={option.values}
              placeholder="Values separated by commas, e.g. 7, 8, 9"
              onChange={(e) => setOption(i, "values", e.target.value)} />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-3">
        {draft.options.length < 3 && (
          <button type="button" className="text-[11px] font-bold text-[#737B8C] hover:text-[#111B3C]"
            onClick={() => onChange({ ...draft, options: [...draft.options, { name: "", values: "" }] })}>
            + Add option
          </button>
        )}
        <button type="button" onClick={create}
          className="ml-auto px-4 py-2 text-xs font-bold rounded-xl bg-[#111B3C] text-white hover:bg-[#FF6B35]">
          {draft.rows.length ? "Update variants" : "Create variants"}
        </button>
      </div>

      {draft.rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-xs">
            <thead>
              <tr className="text-left text-[#737B8C]">
                <th className="py-1 pr-2 font-semibold">Variant</th>
                <th className="py-1 pr-2 font-semibold">Price</th>
                <th className="py-1 pr-2 font-semibold">MRP</th>
                <th className="py-1 pr-2 font-semibold">Stock</th>
                <th className="py-1 pr-2 font-semibold">Image URL</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {draft.rows.map((row, i) => {
                const label = Object.values(row.attributes).join(" / ");
                return (
                  <tr key={rowKey(row.attributes)}>
                    <td className="py-1 pr-2 font-bold text-[#111B3C] whitespace-nowrap">{label}</td>
                    {(["price", "originalPrice", "stock"] as const).map((key) => (
                      <td key={key} className="py-1 pr-2 w-24">
                        <input aria-label={`${label} ${key}`} type="number" min="0" className={input} value={row[key]}
                          onChange={(e) => setRow(i, { [key]: e.target.value })} />
                      </td>
                    ))}
                    <td className="py-1 pr-2">
                      <input aria-label={`${label} image URL`} className={input} value={row.images[0] || ""}
                        placeholder="Optional"
                        onChange={(e) => setRow(i, { images: [e.target.value, ...row.images.slice(1)] })} />
                    </td>
                    <td className="py-1">
                      <button type="button" aria-label={`Remove ${label}`} className="p-2 text-[#737B8C] hover:text-red-600"
                        onClick={() => onChange({ ...draft, rows: draft.rows.filter((_, j) => j !== i) })}>
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="text-[11px] text-[#737B8C] mt-2">A removed variant is discontinued when you save.</p>
        </div>
      )}
    </div>
  );
}
