"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getCustomerToken, getSellerToken } from "@/lib/authManager";

export const OM_API_URL = "https://whatsappai-neis.onrender.com";

export function useOmAuthToken(): string | undefined {
  const pathname = usePathname();
  const [authToken, setAuthToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    const syncToken = () => {
      const isAdminRoute = pathname?.startsWith("/admin");
      const sellerToken = getSellerToken();
      const customerToken = getCustomerToken();
      const resolved = isAdminRoute
        ? sellerToken || customerToken
        : customerToken || sellerToken;

      setAuthToken(resolved || undefined);
    };

    syncToken();

    window.addEventListener("seller-auth:change", syncToken);
    window.addEventListener("seller-auth:unauthorized", syncToken);
    window.addEventListener("auth:change", syncToken);
    window.addEventListener("auth:unauthorized", syncToken);
    window.addEventListener("storage", syncToken);

    return () => {
      window.removeEventListener("seller-auth:change", syncToken);
      window.removeEventListener("seller-auth:unauthorized", syncToken);
      window.removeEventListener("auth:change", syncToken);
      window.removeEventListener("auth:unauthorized", syncToken);
      window.removeEventListener("storage", syncToken);
    };
  }, [pathname]);

  return authToken;
}
