"use client";

import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FiDownload, FiX } from "react-icons/fi";
import { downloadCsv, fetchOrdersReport, ordersReportToCsv } from "@/lib/orderReport";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Status currently selected on the orders page, used as the default. */
  initialStatus?: string;
}

const toInputDate = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const PRESETS: { label: string; days: number | null }[] = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
  { label: "All time", days: null },
];

export default function OrdersReportDialog({ open, onClose, initialStatus = "all" }: Props) {
  const today = toInputDate(new Date());
  const [fromDate, setFromDate] = useState<string>(() => toInputDate(new Date(Date.now() - 29 * 86400000)));
  const [toDate, setToDate] = useState<string>(today);
  const [status, setStatus] = useState<string>(initialStatus);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");

  useEffect(() => {
    if (open) setStatus(initialStatus);
  }, [open, initialStatus]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const applyPreset = (days: number | null) => {
    if (days === null) {
      setFromDate("");
      setToDate("");
      return;
    }
    setFromDate(toInputDate(new Date(Date.now() - (days - 1) * 86400000)));
    setToDate(today);
  };

  const handleDownload = async () => {
    if (fromDate && toDate && fromDate > toDate) {
      toast.error("From date cannot be after To date");
      return;
    }
    setBusy(true);
    setProgress("Preparing report...");
    try {
      const result = await fetchOrdersReport({ fromDate, toDate, status }, setProgress);
      if (result.rows.length === 0) {
        toast.error("No orders found for the selected filters");
        return;
      }
      const range = fromDate || toDate ? `${fromDate || "start"}_to_${toDate || today}` : "all-time";
      const statusPart = status && status !== "all" ? `_${status}` : "";
      downloadCsv(ordersReportToCsv(result.rows), `orders-report_${range}${statusPart}.csv`);
      toast.success(`Report downloaded (${result.rows.length} orders)`);
      if (result.truncated) {
        toast.error("The report hit its row limit and is incomplete. Narrow the date range for older orders.", {
          duration: 8000,
        });
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.message || "Report could not be generated");
    } finally {
      setBusy(false);
      setProgress("");
    }
  };

  const inputCls =
    "w-full px-3 py-2 bg-white border border-[#E5E8EF] rounded-xl text-xs text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/15";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111B3C]/40 p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="orders-report-title"
        className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-[#E5E8EF]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-[#F0F2F7]">
          <div>
            <h2 id="orders-report-title" className="text-base font-extrabold text-[#111B3C]">
              Download Orders Report
            </h2>
            <p className="text-xs text-[#737B8C] mt-1">
              Orders with customer name, email, phone, address, items and totals (CSV, opens in Excel).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="p-1.5 rounded-lg text-[#737B8C] hover:bg-[#F6F8FC] disabled:opacity-50 cursor-pointer"
          >
            <FiX />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                disabled={busy}
                onClick={() => applyPreset(p.days)}
                className="px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] hover:border-[#FF6B35] disabled:opacity-50 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-[11px] font-semibold text-[#737B8C] mb-1">From</span>
              <input
                type="date"
                value={fromDate}
                max={toDate || today}
                onChange={(e) => setFromDate(e.target.value)}
                disabled={busy}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="block text-[11px] font-semibold text-[#737B8C] mb-1">To</span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                max={today}
                onChange={(e) => setToDate(e.target.value)}
                disabled={busy}
                className={inputCls}
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-[11px] font-semibold text-[#737B8C] mb-1">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={busy} className={inputCls}>
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>

          <p className="text-[11px] text-[#737B8C]">
            The report contains customer personal data. Store and share it carefully.
          </p>
          {busy && progress && <p className="text-[11px] font-semibold text-[#FF6B35]" aria-live="polite">{progress}</p>}
        </div>

        <div className="flex justify-end gap-3 px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="px-4 py-2.5 text-xs font-bold rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white disabled:opacity-50 cursor-pointer"
          >
            <FiDownload className={busy ? "animate-pulse" : ""} />
            <span>{busy ? "Generating..." : "Download CSV"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
