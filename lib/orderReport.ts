// Orders report (orders with customer details) for the seller admin.
//
// Preferred source: GET /orders/report?input={fromDate,toDate,status}
// (one call, backend does the filtering). Until the backend ships that
// endpoint, we fall back to paging GET /orders and reading GET /orders/{id}
// for the customer / address details of each order.

import apiClient from "@/lib/api";
import { formatAttributes } from "@/lib/variants";

export interface OrderReportFilters {
  /** yyyy-mm-dd, inclusive, local time. Empty = no lower bound. */
  fromDate: string;
  /** yyyy-mm-dd, inclusive, local time. Empty = no upper bound. */
  toDate: string;
  /** "all" or a status value (pending, processing, shipped, delivered, cancelled). */
  status: string;
}

export interface OrderReportRow {
  orderId: string;
  orderDate: string;
  status: string;
  paymentMethod: string;
  customerName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  items: string;
  itemCount: number;
  subtotal: number | "";
  shipping: number | "";
  tax: number | "";
  total: number;
  currency: string;
  notes: string;
}

export interface OrderReportResult {
  rows: OrderReportRow[];
  source: "backend" | "fallback";
  /** True when the fallback stopped at MAX_ORDERS before reading every order. */
  truncated: boolean;
}

const PAGE_SIZE = 100;
const MAX_ORDERS = 2000;
const DETAIL_CONCURRENCY = 5;

const str = (...values: unknown[]): string => {
  for (const v of values) {
    if (v === null || v === undefined) continue;
    const s = String(v).trim();
    if (s) return s;
  }
  return "";
};

const num = (...values: unknown[]): number | "" => {
  for (const v of values) {
    if (v === null || v === undefined || v === "") continue;
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return "";
};

function extractList(data: any): any[] {
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.data?.orders)) return data.data.orders;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data?.rows)) return data.data.rows;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
}

function summarizeItems(raw: any): { text: string; count: number } {
  const items = raw?.items || raw?.products || raw?.orderItems || [];
  if (!Array.isArray(items) || items.length === 0) {
    return { text: str(raw?.itemsSummary), count: Number(raw?.itemCount) || 0 };
  }
  let count = 0;
  const parts = items.map((it: any) => {
    const qty = Number(it?.quantity) || 1;
    count += qty;
    const title = str(
      it?.name,
      it?.productName,
      it?.itemDescription,
      it?.title,
      it?.product?.title,
      it?.productId ? `Item #${it.productId}` : "Item"
    );
    // Size/colour of a variant line, so the seller knows which one to pack
    const variant = formatAttributes(it?.attributes);
    return `${title}${variant ? ` (${variant})` : ""} x${qty}`;
  });
  return { text: parts.join("; "), count };
}

/** Maps any order shape the backend returns (list row, detail, report row) to a report row. */
export function toReportRow(raw: any): OrderReportRow {
  const ship = raw?.shippingAddress || raw?.postalAddress || {};
  const first = str(raw?.firstName, raw?.name);
  const last = str(raw?.lastName, raw?.lastname);
  const fullName = str(
    raw?.customerName,
    raw?.shipToName,
    [first, last].filter(Boolean).join(" "),
    raw?.partyName
  );
  const { text, count } = summarizeItems(raw);
  return {
    orderId: str(raw?.orderId, raw?.id),
    orderDate: str(raw?.orderDate, raw?.dateTime, raw?.entryDate),
    status: str(raw?.status, raw?.statusId, raw?.currentStatusId),
    paymentMethod: str(raw?.paymentMethod, raw?.paymentMethodType),
    customerName: fullName,
    email: str(raw?.email, raw?.customerEmail),
    phone: str(raw?.phone, raw?.contactNumber, ship?.phone),
    address1: str(raw?.address1, raw?.shipAddress1, raw?.adress, ship?.address1),
    address2: str(raw?.address2, raw?.shipAddress2, raw?.apartment, ship?.address2),
    city: str(raw?.city, raw?.shipCity, ship?.city),
    state: str(raw?.state, raw?.stateProvinceGeoId, raw?.shipState, ship?.state, ship?.stateProvinceGeoId),
    postalCode: str(raw?.postalCode, raw?.shipPostalCode, ship?.postalCode),
    country: str(raw?.country, raw?.shipCountry, raw?.countryGeoId, ship?.country, ship?.countryGeoId),
    items: text,
    itemCount: count,
    subtotal: num(raw?.subtotal, raw?.subTotal),
    shipping: num(raw?.shippingCharge, raw?.shipping, raw?.shippingTotal, raw?.shippingAmount),
    tax: num(raw?.tax, raw?.taxTotal, raw?.taxAmount),
    total: Number(num(raw?.total, raw?.grandTotal, raw?.orderTotal) || 0),
    currency: str(raw?.currency, raw?.currencyUom, raw?.currencyUomId, "INR"),
    notes: str(raw?.notes, raw?.orderNotice, raw?.specialInstructions),
  };
}

function inDateRange(dateValue: string, filters: OrderReportFilters): boolean {
  if (!filters.fromDate && !filters.toDate) return true;
  const t = new Date(dateValue).getTime();
  if (!Number.isFinite(t)) return true; // keep rows we cannot date rather than dropping them
  if (filters.fromDate && t < new Date(`${filters.fromDate}T00:00:00`).getTime()) return false;
  if (filters.toDate && t > new Date(`${filters.toDate}T23:59:59.999`).getTime()) return false;
  return true;
}

function matchesStatus(status: string, wanted: string): boolean {
  if (!wanted || wanted === "all") return true;
  const s = status.toLowerCase();
  if (wanted === "delivered") return s === "delivered" || s === "completed";
  return s === wanted;
}

async function tryBackendReport(
  filters: OrderReportFilters
): Promise<{ rows: OrderReportRow[]; truncated: boolean } | null> {
  const input: Record<string, string> = {};
  if (filters.fromDate) input.fromDate = filters.fromDate;
  if (filters.toDate) input.toDate = filters.toDate;
  if (filters.status && filters.status !== "all") input.status = filters.status;
  const res = await apiClient.get(`/orders/report?input=${encodeURIComponent(JSON.stringify(input))}`, {
    cache: "no-store",
  });
  if (res.status === 401) throw new Error("Your seller session has expired. Please log in again.");
  // Older backends without this endpoint → build the report from /orders instead.
  if (res.status === 404 || res.status === 405 || res.status === 501) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // 400 (bad filter) / 403 (not a seller) etc.: show the backend's reason, do not fall back.
    throw new Error(
      data?.errorDescription ||
        data?.errorMessage ||
        data?.message ||
        (res.status === 403 ? "Seller login is required." : `Report could not be generated (HTTP ${res.status}).`)
    );
  }
  const list = extractList(data);
  return {
    rows: list.map(toReportRow),
    truncated: Boolean(data?.data?.truncated ?? data?.truncated),
  };
}

async function mapWithLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

async function fallbackReport(
  filters: OrderReportFilters,
  onProgress?: (msg: string) => void
): Promise<{ rows: OrderReportRow[]; truncated: boolean }> {
  const summaries: any[] = [];
  let truncated = false;
  for (let page = 0; ; page++) {
    onProgress?.(`Reading orders (page ${page + 1})...`);
    const input: Record<string, unknown> = { viewSize: PAGE_SIZE, viewIndex: page };
    if (filters.status && filters.status !== "all") input.status = filters.status;
    const res = await apiClient.get(`/orders?input=${encodeURIComponent(JSON.stringify(input))}`);
    if (res.status === 401) throw new Error("Your seller session has expired. Please log in again.");
    if (!res.ok) throw new Error(`Orders could not be loaded (HTTP ${res.status}).`);
    const data = await res.json().catch(() => null);
    const list = extractList(data);
    summaries.push(...list);
    const total = Number(data?.pagination?.total ?? data?.data?.total ?? data?.data?.orderCount ?? NaN);
    if (summaries.length >= MAX_ORDERS) {
      truncated = true;
      summaries.length = MAX_ORDERS;
      break;
    }
    if (list.length < PAGE_SIZE || (Number.isFinite(total) && summaries.length >= total)) break;
  }

  // Filter on the list data first so we only fetch details we need.
  const wanted = summaries.filter((o) => {
    const row = toReportRow(o);
    return inDateRange(row.orderDate, filters) && matchesStatus(row.status, filters.status);
  });

  let done = 0;
  const rows = await mapWithLimit(wanted, DETAIL_CONCURRENCY, async (summary) => {
    const id = str(summary?.orderId, summary?.id);
    let merged = summary;
    if (id) {
      const res = await apiClient.get(`/orders/${encodeURIComponent(id)}`);
      if (res.ok) {
        const json = await res.json().catch(() => null);
        const detail = json?.order || json?.data?.order || json?.data || json;
        if (detail && typeof detail === "object") merged = { ...summary, ...detail };
      }
    }
    done++;
    onProgress?.(`Reading customer details (${done}/${wanted.length})...`);
    return toReportRow(merged);
  });

  return { rows, truncated };
}

export async function fetchOrdersReport(
  filters: OrderReportFilters,
  onProgress?: (msg: string) => void
): Promise<OrderReportResult> {
  onProgress?.("Preparing report...");
  const backend = await tryBackendReport(filters);
  if (backend) {
    // The backend already filters by date (Asia/Kolkata) and status; use its rows as they are.
    return { rows: backend.rows, source: "backend", truncated: backend.truncated };
  }
  const { rows, truncated } = await fallbackReport(filters, onProgress);
  return { rows, source: "fallback", truncated };
}

const COLUMNS: { key: keyof OrderReportRow; label: string }[] = [
  { key: "orderId", label: "Order ID" },
  { key: "orderDate", label: "Order Date" },
  { key: "status", label: "Status" },
  { key: "paymentMethod", label: "Payment Method" },
  { key: "customerName", label: "Customer Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "address1", label: "Address Line 1" },
  { key: "address2", label: "Address Line 2" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "postalCode", label: "Postal Code" },
  { key: "country", label: "Country" },
  { key: "items", label: "Items" },
  { key: "itemCount", label: "Item Qty" },
  { key: "subtotal", label: "Subtotal" },
  { key: "shipping", label: "Delivery" },
  { key: "tax", label: "GST (included in total)" },
  { key: "total", label: "Order Total" },
  { key: "currency", label: "Currency" },
  { key: "notes", label: "Notes" },
];

function formatDate(value: string): string {
  const d = new Date(value);
  if (!value || !Number.isFinite(d.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  // Stop spreadsheet formula injection from customer-entered text
  // (keep "+91..." phone numbers and negative numbers as they are).
  if (/^[=@\t\r]/.test(s) || /^[+-](?![\d\s().]+$)/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function ordersReportToCsv(rows: OrderReportRow[]): string {
  const header = COLUMNS.map((c) => csvCell(c.label)).join(",");
  const lines = rows.map((row) =>
    COLUMNS.map((c) => csvCell(c.key === "orderDate" ? formatDate(row.orderDate) : row[c.key])).join(",")
  );
  return [header, ...lines].join("\r\n");
}

export function downloadCsv(csv: string, fileName: string): void {
  // BOM so Excel opens UTF-8 (₹, Hindi names) correctly.
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
