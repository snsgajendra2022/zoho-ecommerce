"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getCustomerUserLoginId,
  getSellerUserLoginId,
} from "@/lib/authManager";

/**
 * Always same-origin `/om-api` — never call Render from the browser (CORS blocks it).
 * Matches garden-booking-platform-frontend WhatsAppAiPanel.
 */
export const OM_API_URL = "/om-api";

/** Stable project identity — avoids 403 "registered to a different app origin". */
export const OM_PROJECT_NAME =
  process.env.NEXT_PUBLIC_OM_PROJECT_NAME?.trim() || "Zoho Ecommerce";

export const OM_PROJECT_ID =
  process.env.NEXT_PUBLIC_OM_PROJECT_ID?.trim() || "zoho-ecommerce-local";

/**
 * OM auth token from localStorage `token` only (same as garden-booking).
 * Do NOT use OFBiz access_token / seller_access_token — those are not OM JWTs.
 */
function readLocalOmToken() {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem("token")?.trim() || "";
  } catch {
    return "";
  }
}

export function useOmAuthToken(): string | undefined {
  const [authToken, setAuthToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    const sync = () => {
      const token = readLocalOmToken();
      setAuthToken(token || undefined);
    };
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === "token") sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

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
