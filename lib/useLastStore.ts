"use client";

import { useEffect, useState } from "react";
import { formatSlugToName } from "./storeUrl";

const KEY = "last_store";

/**
 * Cart, orders and profile pages have no store in their address.
 * They keep showing the store the visitor was last on.
 *
 * A name made up from the address (e.g. "Gajendrafashion") is only a stand-in while the
 * real store name loads, so it is never saved over a real one.
 */
export function useLastStore(storeSlug: string | null, storeName: string | null) {
  const [last, setLast] = useState<{ slug: string; name: string } | null>(null);
  const isStandIn = !!storeSlug && storeName === formatSlugToName(storeSlug);

  useEffect(() => {
    try {
      let saved = JSON.parse(localStorage.getItem(KEY) || "null");
      // Drop a stand-in name that an earlier version saved by mistake
      if (saved?.slug && saved.name === formatSlugToName(saved.slug)) saved = { slug: saved.slug, name: "" };
      if (storeSlug && storeName && !isStandIn) {
        localStorage.setItem(KEY, JSON.stringify({ slug: storeSlug, name: storeName }));
        return;
      }
      setLast(saved);
    } catch {
      setLast(null);
    }
  }, [storeSlug, storeName, isStandIn]);

  if (!storeSlug) return { storeSlug: last?.slug || null, storeName: last?.name || null };
  if (isStandIn && last?.slug === storeSlug && last.name) return { storeSlug, storeName: last.name };
  return { storeSlug, storeName };
}
