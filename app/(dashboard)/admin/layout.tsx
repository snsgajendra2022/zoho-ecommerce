"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isSellerAuthenticated } from "@/lib/authManager";

function readSellerAuthNow() {
  if (typeof window === "undefined") return false;
  try {
    return isSellerAuthenticated();
  } catch {
    return false;
  }
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthRoute =
    pathname === "/admin/login" || pathname === "/admin/register";

  // Start authorized immediately when a seller token already exists — skip spinner flash.
  const [isAuthorized, setIsAuthorized] = useState(() =>
    isAuthRoute ? true : readSellerAuthNow()
  );

  useEffect(() => {
    if (isAuthRoute) {
      setIsAuthorized(true);
      return;
    }

    const checkSellerAuth = () => {
      const hasSellerAuth = isSellerAuthenticated();
      if (!hasSellerAuth) {
        setIsAuthorized(false);
        const redirectUrl = `/admin/login?redirect=${encodeURIComponent(pathname || "/admin")}`;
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
      window.removeEventListener("seller-auth:unauthorized", handleSellerAuthChange);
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
          <p className="text-xs font-semibold text-[#737B8C]">Verifying Seller Authorization...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
