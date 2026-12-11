"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isSellerAuthenticated } from "@/lib/authManager";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthRoute =
    pathname === "/admin/login" || pathname === "/admin/register";

  /**
   * Hydration-safe: never read localStorage during useState init.
   * Server and first client paint must match (React #418).
   * Auth routes start open; protected routes start locked until useEffect.
   */
  const [isAuthorized, setIsAuthorized] = useState(isAuthRoute);

  useEffect(() => {
    if (isAuthRoute) {
      setIsAuthorized(true);
      return;
    }

    const checkSellerAuth = () => {
      const hasSellerAuth = isSellerAuthenticated();
      if (!hasSellerAuth) {
        setIsAuthorized(false);
        const redirectUrl = `/admin/login?redirect=${encodeURIComponent(
          pathname || "/admin"
        )}`;
        router.replace(redirectUrl);
      } else {
        setIsAuthorized(true);
      }
    };

    checkSellerAuth();

    const handleSellerAuthChange = () => checkSellerAuth();
    window.addEventListener("seller-auth:change", handleSellerAuthChange);
    window.addEventListener("seller-auth:unauthorized", handleSellerAuthChange);

    return () => {
      window.removeEventListener("seller-auth:change", handleSellerAuthChange);
      window.removeEventListener(
        "seller-auth:unauthorized",
        handleSellerAuthChange
      );
    };
  }, [pathname, isAuthRoute, router]);

  if (isAuthRoute) {
    return <>{children}</>;
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8FC]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#E5E8EF] border-t-[#111B3C] rounded-full animate-spin" />
          <p className="text-xs font-semibold text-[#737B8C]">
            Verifying Seller Authorization...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
