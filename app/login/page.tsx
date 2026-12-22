"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import toast from "react-hot-toast";
import apiClient, { getSafeRedirectPath, isCustomerAuthenticated, setCustomerSession } from "@/lib/api";
import cartApi from "@/lib/cartApi";
import { FiMail, FiLock, FiArrowRight } from "react-icons/fi";
import { motion } from "framer-motion";
import { useStoreAuthRoute } from "@/lib/useStoreAuthRoute";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

const LoginForm = () => {
  const router = useRouter();
  useStoreAuthRoute("login");
  const searchParams = useSearchParams();
  const storeSlug = (useParams()?.storeSlug as string) || "";
  const base = storeSlug ? `/${storeSlug}` : "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { status: sessionStatus } = useSession();

  const rawRedirect = searchParams.get("redirect") || searchParams.get("callbackUrl");
  let safeRedirect = getSafeRedirectPath(rawRedirect, "");
  if (safeRedirect.startsWith("/admin")) {
    safeRedirect = "";
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (safeRedirect) {
        sessionStorage.setItem("login_redirect", safeRedirect);
      } else {
        const stored = sessionStorage.getItem("login_redirect");
        if (!stored || stored.startsWith("/admin") || stored.includes("/login")) {
          if (document.referrer) {
            try {
              const refUrl = new URL(document.referrer);
              if (
                refUrl.origin === window.location.origin &&
                !refUrl.pathname.startsWith("/admin") &&
                !refUrl.pathname.endsWith("/login") &&
                !refUrl.pathname.endsWith("/register")
              ) {
                sessionStorage.setItem("login_redirect", refUrl.pathname + refUrl.search);
              }
            } catch {}
          }
        }
      }
    }
  }, [safeRedirect]);

  useEffect(() => {
    const expired = searchParams.get("expired");
    if (expired === "true") {
      setError("Your session has expired. Please log in again.");
      toast.error("Your session has expired. Please log in again.", { id: "session-expired-toast" });
      return;
    }

    const targetDest = safeRedirect || (typeof window !== "undefined" ? sessionStorage.getItem("login_redirect") : null) || "/";

    if (typeof window !== "undefined" && isCustomerAuthenticated()) {
      router.replace(targetDest);
    } else if (sessionStatus === "authenticated") {
      router.replace(targetDest);
    }
  }, [sessionStatus, router, searchParams, safeRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const identifier = email.trim();

    if (!identifier) {
      setError("Please enter your email or username");
      toast.error("Please enter your email or username");
      setIsLoading(false);
      return;
    }

    if (!password) {
      setError("Please enter your password");
      toast.error("Please enter your password");
      setIsLoading(false);
      return;
    }

    const payload = {
      username: identifier,
      userLoginId: identifier,
      email: identifier.includes("@") ? identifier : "",
      password: password,
      firstName: "",
      lastName: "",
    };

    try {
      const directRes = await apiClient.post("/auth/login", payload);
      const directData = await directRes.json().catch(() => null);
      const token = directData?.data?.access_token || directData?.access_token;
      const returnedLoginId = directData?.data?.userLoginId || directData?.userLoginId || identifier;
      const isSuccess = directRes.ok || directData?.statusCode === 200 || directData?.statusCode === 0 || !!token;

      if (isSuccess && token) {
        const resolvedCustomerEmail = identifier.includes("@")
          ? identifier
          : directData?.user?.email || directData?.data?.email || directData?.email || directData?.data?.user?.email || "";

        setCustomerSession({
          access_token: token,
          userLoginId: returnedLoginId,
          email: resolvedCustomerEmail,
          username: identifier,
          role: "CUSTOMER",
          firstName: directData?.user?.firstName || directData?.data?.firstName || "",
          lastName: directData?.user?.lastName || directData?.data?.lastName || "",
          user: directData?.user || directData?.data?.user || null,
        });
        setError("");
        toast.success(directData?.successMessage || "Welcome back! 🎉");

        if (typeof window !== "undefined") {
          const pendingBuyNowStr = sessionStorage.getItem("pending_buy_now");
          if (pendingBuyNowStr) {
            try {
              const pending = JSON.parse(pendingBuyNowStr);
              sessionStorage.removeItem("pending_buy_now");
              if (["BUY_NOW", "ADD_TO_CART"].includes(pending?.type) && pending?.productId) {
                const slug = pending.storeSlug !== "default" ? pending.storeSlug : undefined;
                const added = await cartApi.updateCart({
                  productId: pending.productId,
                  quantity: pending.quantity || 1,
                  price: pending.price,
                  name: pending.name,
                  storeSlug: slug,
                }, slug);
                if (!added.ok) {
                  // e.g. a size still has to be chosen: send them to the product instead
                  toast.error(added.error || "Could not add the product to your cart");
                  const prefix = slug ? `/${slug}` : "";
                  router.replace(pending.productSlug ? `${prefix}/product/${pending.productSlug}` : prefix || "/");
                  return;
                }
                // Add to Cart returns to where the shopper was; Buy Now goes on to checkout
                const dest =
                  pending.type === "ADD_TO_CART"
                    ? safeRedirect || (slug ? `/${slug}/cart` : "/cart")
                    : slug
                    ? `/${slug}/checkout`
                    : "/checkout";
                router.replace(dest);
                return;
              }
            } catch {}
          }
        }

        const target = safeRedirect || (typeof window !== "undefined" ? sessionStorage.getItem("login_redirect") : null) || "/";
        if (typeof window !== "undefined") sessionStorage.removeItem("login_redirect");
        router.replace(target);
      } else {
        const res = await signIn("credentials", {
          redirect: false,
          email: identifier,
          password: password,
        });

        if (res?.error) {
          setError("Invalid email or password");
          toast.error("Invalid email or password");
          setIsLoading(false);
        } else if (res?.ok) {
          setError("");
          toast.success("Welcome back! 🎉");
          const target = safeRedirect || (typeof window !== "undefined" ? sessionStorage.getItem("login_redirect") : null) || "/";
          if (typeof window !== "undefined") sessionStorage.removeItem("login_redirect");
          router.replace(target);
        }
      }
    } catch {
      setError("Unable to connect to authentication service. Please check your connection.");
      toast.error("Unable to connect to authentication service");
      setIsLoading(false);
    }
  };

  return (
    <TwoPanelAuthLayout
      portalBadge="Customer Portal"
      leftHeadline="Welcome back to your account."
      leftDescription="Sign in to manage your account and access your purchases."
      formCardMaxWidthClass="max-w-[400px]"
      backLink={{ href: base || "/", label: "← Continue Shopping" }}
    >
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-[var(--auth-ink,#111B3C)] tracking-tight font-display">
          Customer Sign In
        </h1>
        <p className="text-xs text-[var(--auth-muted,#737B8C)] mt-1.5">
          Enter your email or username to access your account.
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
          id="customer-email"
          label="Email or Username"
          type="text"
          required
          autoComplete="username"
          disabled={isLoading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          icon={FiMail}
        />

        <AuthPasswordInput
          id="customer-password"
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
              href={`${base}/forgot-password`}
              className="text-xs font-semibold text-[var(--auth-accent,#FF6B35)] hover:underline"
            >
              Forgot?
            </Link>
          }
        />

        <div className="flex items-center pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[var(--auth-accent,#FF6B35)] focus:ring-[var(--auth-accent,#FF6B35)] accent-[var(--auth-accent,#FF6B35)]"
            />
            <span className="text-xs text-[var(--auth-muted,#737B8C)]">Keep me signed in</span>
          </label>
        </div>

        <AuthSubmitButton
          isLoading={isLoading}
          loadingText="Signing In..."
          icon={FiArrowRight}
          className="mt-2"
        >
          Sign In
        </AuthSubmitButton>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--auth-line,#E5E7EB)] text-center space-y-2 text-xs text-[var(--auth-muted,#737B8C)]">
        <p>
          Don&apos;t have an account?{" "}
          <Link href={`${base}/register${searchParams.toString() ? `?${searchParams.toString()}` : ""}`} className="font-bold text-[var(--auth-accent,#FF6B35)] hover:underline">
            Create Account
          </Link>
        </p>
        <p>
          <Link href="/admin/login" className="text-[var(--auth-ink,#111B3C)] font-semibold hover:underline">
            Are you a seller? Sign in here →
          </Link>
        </p>
      </div>
    </TwoPanelAuthLayout>
  );
};

const LoginPage = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--auth-soft,#F6F8FC)] flex items-center justify-center text-xs text-[var(--auth-muted,#737B8C)]">
          <div className="w-10 h-10 border-4 border-[var(--auth-line,#E5E7EB)] border-t-[var(--auth-ink,#111B3C)] rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
};

export default LoginPage;
