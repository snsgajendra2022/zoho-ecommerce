"use client";

// Password reset now happens on the forgot-password page with an email OTP.
// Old reset links (and bookmarks) land here and are sent to the right forgot page.

import { Suspense, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <RedirectToForgot />
    </Suspense>
  );
}

function RedirectToForgot() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeSlug = (useParams()?.storeSlug as string) || "";
  const isSeller = searchParams.get("portal") === "seller";

  useEffect(() => {
    const target = isSeller
      ? "/forgot-password?portal=seller"
      : storeSlug
      ? `/${storeSlug}/forgot-password`
      : "/forgot-password";
    router.replace(target);
  }, [router, isSeller, storeSlug]);

  return null;
}
