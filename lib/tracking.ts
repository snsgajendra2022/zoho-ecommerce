// Courier tracking details of a shipped order.

export interface Tracking {
  trackingUrl: string;
  trackingNumber: string;
  courierName: string;
}

export const EMPTY_TRACKING: Tracking = { trackingUrl: "", trackingNumber: "", courierName: "" };

/** Only web addresses may become a link, so nothing like "javascript:" can be opened. */
export function safeTrackingUrl(value: unknown): string {
  const text = String(value || "").trim();
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

export function readTracking(order: any): Tracking {
  return {
    trackingUrl: safeTrackingUrl(order?.trackingUrl),
    trackingNumber: String(order?.trackingNumber || ""),
    courierName: String(order?.courierName || ""),
  };
}
