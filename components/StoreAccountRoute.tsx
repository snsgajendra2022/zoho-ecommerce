"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Account links point to /orders, /wishlist and /profile. When the visitor came
 * from a store, show the same page under /{storeSlug} with that store's theme.
 */
export default function StoreAccountRoute() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!pathname || !/^[/](orders|wishlist|profile)([/]|$)/.test(pathname)) return;
    let slug = "";
    try {
      slug = JSON.parse(localStorage.getItem("last_store") || "null")?.slug || "";
    } catch {
      slug = "";
    }
    if (slug) router.replace(`/${slug}${pathname}${window.location.search}`);
  }, [pathname, router]);

  return null;
}
