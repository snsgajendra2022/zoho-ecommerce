// Customer's "Track" link; shows nothing until the seller has added a tracking link.
import React from "react";
import { FiTruck, FiExternalLink } from "react-icons/fi";
import { readTracking } from "@/lib/tracking";

export default function TrackButton({ order }: { order: any }) {
  const { trackingUrl, trackingNumber, courierName } = readTracking(order);
  if (!trackingUrl) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-2 print:hidden">
      <a
        href={trackingUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold"
      >
        <FiTruck /> Track Order <FiExternalLink />
      </a>
      {(courierName || trackingNumber) && (
        <span className="text-[11px] text-[var(--text-secondary)]">
          {[courierName, trackingNumber].filter(Boolean).join(" · ")}
        </span>
      )}
    </span>
  );
}
