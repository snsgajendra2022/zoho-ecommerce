"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import apiClient, { setSellerSession, isSellerAuthenticated, getSafeRedirectPath } from "@/lib/api";
import { FiUser, FiLock, FiArrowRight } from "react-icons/fi";
import { motion } from "framer-motion";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

const SellerLoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const rawRedirect = searchParams.get("redirect") || searchParams.get("callbackUrl");
  const safeRedirect = rawRedirect?.startsWith("/admin")
    ? getSafeRedirectPath(rawRedirect, "/admin")
    : "/admin";

  useEffect(() => {
    const expired = searchParams.get("expired");
    if (expired === "true") {
      setError("Your seller session has expired. Please sign in again.");
      toast.error("Your seller session has expired. Please sign in again.", { id: "seller-expired-toast" });
      return;
    }

    if (typeof window !== "undefined" && isSellerAuthenticated()) {
      router.replace(safeRedirect);
    }
  }, [router, searchParams, safeRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setError("Please enter your seller email or username.");
      toast.error("Please enter your seller email or username.");
      return;
    }

    if (!password) {
      setError("Please enter your password");
      toast.error("Please enter your password");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const isEmail = cleanIdentifier.includes("@");
      const payload: Record<string, string> = {
        password: password,
        username: cleanIdentifier,
        ...(isEmail ? { email: cleanIdentifier } : {}),
      };

      if (!isEmail) {
        try {
          const sellersRes = await apiClient.get("/sellers");
          if (sellersRes.ok) {
            const json = await sellersRes.json().catch(() => null);
            const sellers: any[] = json?.data?.sellers || json?.sellers || [];
            const cleanLower = cleanIdentifier.toLowerCase();
            const matched = sellers.find((s: any) => {
              if (!s) return false;
              const sLogin = (s.userLoginId || "").toLowerCase();
              const sEmail = (s.email || "").toLowerCase();
              const sSlug = (s.slug || "").toLowerCase();
              const sName = (s.name || "").toLowerCase();
              return (
                sLogin === cleanLower ||
                sSlug === cleanLower ||
                sEmail === cleanLower ||
                sEmail.startsWith(cleanLower + "@") ||
                sName === cleanLower ||
                sName.startsWith(cleanLower)
              );
            });
            if (matched) {
              if (matched.email) payload.email = matched.email;
              if (matched.userLoginId) {
                payload.username = matched.userLoginId;
              }
            }
          }
        } catch {
          // Non-fatal
        }
      }

      let res = await apiClient.post("/auth/seller/login", payload, {
        authType: "seller",
        redirectOn401: false,
      });

      if (!res.ok && res.status === 404) {
        res = await apiClient.post("/auth/login", payload, {
          authType: "seller",
          redirectOn401: false,
        });
      }

      const data = await res.json().catch(() => null);

      if (res.ok && (data?.statusCode === 200 || data?.statusCode === 0 || !!data?.data?.access_token)) {
        const resData = data?.data || data;
        const token = resData?.access_token || data?.access_token;
        const userLoginId = resData?.userLoginId || data?.userLoginId || cleanIdentifier;
        const role = resData?.role || data?.role || "SELLER";
        const storeName = resData?.storeName || resData?.seller?.storeName || "";
        const slug = resData?.slug || resData?.seller?.slug || "";
        const tokenType = resData?.token_type || resData?.tokenType || "Bearer";
        const expiresIn = resData?.expires_in || resData?.expiresIn || "1800";

        if (!token) {
          throw new Error("Missing seller access token in server response");
        }

        if (!slug) {
          throw new Error("Incomplete seller login response: Missing store slug from server.");
        }

        setSellerSession({
          access_token: token,
          accessToken: token,
          userLoginId: userLoginId,
          role: role,
          slug: slug,
          storeName: storeName,
          token_type: tokenType,
          tokenType: tokenType,
          expires_in: expiresIn,
          expiresIn: expiresIn,
          user: {
            userLoginId,
            email: cleanIdentifier.includes("@") ? cleanIdentifier : (resData?.email || data?.email || ""),
            username: cleanIdentifier,
            role,
            slug: slug,
            storeName: storeName,
            token_type: tokenType,
            expires_in: expiresIn,
          },
        });

        toast.success(data?.successMessage || "Seller authentication successful! 🎉");
        router.replace(safeRedirect);
      } else {
        const msg =
          data?.errorMessage ||
          data?.error ||
          data?.message ||
          data?.statusDescription ||
          (res.status === 401
            ? "Invalid seller credentials. Please check your email or username and password."
            : res.status === 403
            ? "Access denied. Your account is not authorized as a seller."
            : res.status === 400
            ? "Invalid login request. Please verify your seller credentials."
            : res.status === 502 || res.status === 503 || res.status === 504
            ? "Cannot reach the server. Please try again."
            : "Invalid seller credentials. Please verify your email or username and password.");
        setError(msg);
        toast.error(msg);
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error("Seller login error:", err);
      const msg = err?.message || "Unable to connect to seller authentication service";
      setError(msg);
      toast.error(msg);
      setIsLoading(false);
    }
  };

  return (
    <TwoPanelAuthLayout
      portalBadge="SELLER PORTAL"
      leftHeadline="Welcome back to your store."
      leftDescription="Sign in to manage your stores, sync products with Zoho, and keep your business running smoothly."
      leftIllustrationSrc="/assets/logo-panel-transparent.png"
      formCardMaxWidthClass="max-w-[400px]"
      backLink={{ href: "/", label: "← Back to Store" }}
    >
      <div className="mb-6 text-center">
        <h1 className="text-[26px] font-[750] text-[#111B3C] tracking-tight font-display">
          Seller Sign In
        </h1>
        <p className="text-[14px] font-[400] text-[#737B8C] mt-1.5 leading-snug">
          Sign in to manage your store.
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2"
        >
          <span className="text-sm">⚠️</span>
          <span className="leading-snug">{error}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          id="seller-identifier"
          label="Email or Username"
          type="text"
          required
          autoComplete="username"
          disabled={isLoading}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="admin@yourcompany.com"
          icon={FiUser}
        />

        <AuthPasswordInput
          id="seller-password"
          label="Password"
          required
          autoComplete="current-password"
          disabled={isLoading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          icon={FiLock}
          showPassword={showPassword}
          onToggleShow={() => setShowPassword((prev) => !prev)}
          rightLabelAction={
            <Link
              href="/forgot-password?portal=seller"
              className="text-[13px] font-[600] text-[#FF6B35] hover:underline"
            >
              Forgot Password?
            </Link>
          }
        />

        <div className="flex items-center pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#FF6B35] focus:ring-[#FF6B35] accent-[#FF6B35]"
            />
            <span className="text-[13px] font-[400] text-[#737B8C]">Keep me signed in</span>
          </label>
        </div>

        <AuthSubmitButton
          isLoading={isLoading}
          loadingText="Signing In..."
          icon={FiArrowRight}
          className="mt-2 text-[15px] font-[700]"
        >
          Sign In
        </AuthSubmitButton>
      </form>

      <div className="mt-6 pt-5 border-t border-[#E5E7EB] text-center space-y-2 text-[12px] sm:text-[13px] font-[500] text-[#737B8C]">
        <p>
          Don&apos;t have a seller account?{" "}
          <Link href="/admin/register" className="font-[600] text-[#FF6B35] hover:underline">
            Register as Seller
          </Link>
        </p>
      </div>
    </TwoPanelAuthLayout>
  );
};

export default function SellerLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FC]">
          <div className="w-10 h-10 border-4 border-[#E5E7EB] border-t-[#111B3C] rounded-full animate-spin" />
        </div>
      }
    >
      <SellerLoginForm />
    </Suspense>
  );
}
