"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isReservedSlug } from "./storeUrl";

/**
 * Many links point to /login and /register. When the visitor's store is known,
 * move them to /{storeSlug}/login so the page carries that store's name and theme.
 */
export function useStoreAuthRoute(page: "login" | "register" | "forgot-password" | "reset-password", enabled = true) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!enabled || pathname !== `/${page}`) return;
    const params = new URLSearchParams(window.location.search);
    const target = params.get("redirect") || params.get("callbackUrl") || "";
    let slug = target.startsWith("/") ? target.split(/[/?#]/)[1] : "";
    if (!slug || isReservedSlug(slug)) {
      try {
        slug = JSON.parse(localStorage.getItem("last_store") || "null")?.slug || "";
      } catch {
        slug = "";
      }
    }
    if (slug && !isReservedSlug(slug)) router.replace(`/${slug}/${page}${window.location.search}`);
  }, [pathname, page, enabled, router]);
}
