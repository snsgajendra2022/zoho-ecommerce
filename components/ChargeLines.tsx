// Delivery and GST rows under an order total.
// With `always`, Delivery ("Free" when 0) and GST rows show even when the amount is zero.
import React from "react";
import { formatPrice } from "@/lib/money";
import { readCharges } from "@/lib/charges";

export default function ChargeLines({ source, always = false }: { source: any; always?: boolean }) {
  const { shipping, tax } = readCharges(source);
  return (
    <>
      {(always || !!shipping) && (
        <span className="flex justify-between gap-4 text-xs">
          <span>Delivery</span>
          <span>{shipping ? formatPrice(shipping) : "Free"}</span>
        </span>
      )}
      {(always || !!tax) && (
        <span className="flex justify-between gap-4 text-xs opacity-70">
          <span>Includes GST</span>
          <span>{formatPrice(tax || 0)}</span>
        </span>
      )}
    </>
  );
}
