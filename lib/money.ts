/** Single place for how prices are shown across the store and admin. */
export function formatPrice(value: unknown): string {
  const n = Number(value) || 0;
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
