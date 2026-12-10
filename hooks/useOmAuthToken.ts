"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getCustomerToken,
  getCustomerUserLoginId,
  getSellerToken,
  getSellerUserLoginId,
} from "@/lib/authManager";

/**
 * Always same-origin `/om-api` — never call Render from the browser (CORS blocks it).
 */
export const OM_API_URL = "/om-api";

/** Stable project identity — avoids 403 "registered to a different app origin". */
export const OM_PROJECT_NAME =
  process.env.NEXT_PUBLIC_OM_PROJECT_NAME?.trim() || "Zoho Ecommerce";

export const OM_PROJECT_ID =
  process.env.NEXT_PUBLIC_OM_PROJECT_ID?.trim() || "zoho-ecommerce-local";

/**
 * Token from the logged-in user session (seller or customer).
 * This is what OM receives — not a static OM_AUTH_TOKEN from .env.
 */
export function useOmAuthToken(): string | undefined {
  const pathname = usePathname();
  const [authToken, setAuthToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    const sync = () => {
      const isAdminRoute = pathname?.startsWith("/admin");
      const sellerToken = getSellerToken();
      const customerToken = getCustomerToken();
      const resolved = isAdminRoute
        ? sellerToken || customerToken
        : customerToken || sellerToken;
      setAuthToken(resolved || undefined);
    };

    sync();
    window.addEventListener("seller-auth:change", sync);
    window.addEventListener("seller-auth:unauthorized", sync);
    window.addEventListener("auth:change", sync);
    window.addEventListener("auth:unauthorized", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("seller-auth:change", sync);
      window.removeEventListener("seller-auth:unauthorized", sync);
      window.removeEventListener("auth:change", sync);
      window.removeEventListener("auth:unauthorized", sync);
      window.removeEventListener("storage", sync);
    };
  }, [pathname]);

  return authToken;
}

export function useOmHostIdentity() {
  const pathname = usePathname();
  const authToken = useOmAuthToken();
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [role, setRole] = useState<string | undefined>(undefined);

  useEffect(() => {
    const sync = () => {
      const isAdminRoute = pathname?.startsWith("/admin");
      const sellerId = getSellerUserLoginId() || undefined;
      const customerId = getCustomerUserLoginId() || undefined;
      if (isAdminRoute && sellerId) {
        setUserId(sellerId);
        setRole("seller");
        return;
      }
      if (customerId) {
        setUserId(customerId);
        setRole("customer");
        return;
      }
      if (sellerId) {
        setUserId(sellerId);
        setRole("seller");
        return;
      }
      setUserId(undefined);
      setRole(undefined);
    };
    sync();
    window.addEventListener("seller-auth:change", sync);
    window.addEventListener("auth:change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("seller-auth:change", sync);
      window.removeEventListener("auth:change", sync);
      window.removeEventListener("storage", sync);
    };
  }, [pathname]);

  return { authToken, userId, role };
}
