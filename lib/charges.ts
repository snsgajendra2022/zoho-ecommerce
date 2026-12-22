// GST and delivery charges.
//
// Prices are GST-inclusive (as MRP is in India), so GST is a part of the price and is never
// added on top. Delivery is added by the backend: the shop only ever shows the backend's
// totals, so what the customer sees is always what the order records.

/** Current Indian GST slabs. */
export const GST_RATES = [0, 3, 5, 18, 40];

const amount = (...values: unknown[]): number | undefined => {
  for (const value of values) {
    if (value === undefined || value === null || value === "") continue;
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
};

/** A product's delivery line. Empty when the server does not send a charge. */
export function deliveryText(shippingFee: unknown): string {
  const fee = amount(shippingFee);
  if (fee === undefined) return "";
  return fee > 0 ? `Delivery ₹${fee.toLocaleString("en-IN")}` : "Free delivery";
}

/** The GST contained in a tax-inclusive price. */
export function gstIncluded(price: number, rate: number): number {
  return rate > 0 ? Math.round((price - (price * 100) / (100 + rate)) * 100) / 100 : 0;
}

/** Delivery and GST figures of a cart, order or invoice. Undefined when the server sends none. */
export function readCharges(source: any): { shipping?: number; tax?: number } {
  return {
    shipping: amount(source?.shippingCharge, source?.shipping, source?.shippingTotal, source?.shippingAmount),
    tax: amount(source?.taxTotal, source?.tax, source?.taxAmount),
  };
}
