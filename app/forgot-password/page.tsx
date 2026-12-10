"use client";

import Link from "next/link";
import React, { Suspense, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import { useStoreAuthRoute } from "@/lib/useStoreAuthRoute";
import { FiMail, FiArrowRight, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import { motion } from "framer-motion";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordForm />
    </Suspense>
  );
}

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const isSeller = searchParams.get("portal") === "seller";
  const storeSlug = (useParams()?.storeSlug as string) || "";
  // Sellers go back to the seller sign-in; customers to their store's sign-in
  const loginHref = isSeller ? "/admin/login" : storeSlug ? `/${storeSlug}/login` : "/login";
  useStoreAuthRoute("forgot-password", !isSeller);

  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const value = email.trim();
    if (!value || !/^\S+@\S+\.\S+$/.test(value)) {
      setError("Please enter the email address you registered with");
      return;
    }

    setIsSending(true);
    try {
      // The reset link is sent to the registered email only. The reply is never used to
      // sign anyone in or to fill in a token, and it looks the same whether or not the
      // account exists, so nobody can find out who is registered.
      await apiClient.post("/password/forgot", {
        userLoginId: value,
        email: value,
        portal: isSeller ? "seller" : "customer",
        storeSlug: isSeller ? undefined : storeSlug || undefined,
      });
    } catch {
      // Shown as sent either way
    } finally {
      setIsSending(false);
      setSentTo(value);
      toast.success("Request received");
    }
  };

  return (
    <TwoPanelAuthLayout
      portalBadge="Account Recovery"
      leftHeadline="Reset your account password."
      leftDescription="We will email a secure link to the address you registered with."
      formCardMaxWidthClass="max-w-[400px]"
      backLink={{ href: loginHref, label: "← Back to Sign In" }}
    >
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-[var(--auth-ink,#111B3C)] tracking-tight font-display">
          {sentTo ? "Check your email" : "Forgot Password"}
        </h1>
        <p className="text-xs text-[var(--auth-muted,#737B8C)] mt-1.5">
          {sentTo
            ? "Open the link in the email to choose a new password."
            : "Enter your registered email and we will send you a link to reset your password."}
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

      {sentTo ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-start gap-2">
            <FiCheckCircle className="text-base text-emerald-600 flex-shrink-0 mt-0.5" />
            <span className="leading-snug">
              If an account exists for <strong>{sentTo}</strong>, a password reset link has been sent. The link is valid for 30
              minutes. Check your spam folder if it does not arrive.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setEmail("");
            }}
            className="w-full text-center text-xs text-[var(--auth-muted,#737B8C)] hover:text-[var(--auth-ink,#111B3C)] font-semibold transition-colors"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <AuthInput
            id="forgot-email"
            label="Registered Email Address"
            type="email"
            disabled={isSending}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            icon={FiMail}
          />

          <AuthSubmitButton isLoading={isSending} loadingText="Sending..." icon={FiArrowRight} className="mt-3">
            Send Reset Link
          </AuthSubmitButton>
        </form>
      )}

      <div className="mt-6 pt-5 border-t border-[#E5E7EB] text-center">
        <Link
          href={loginHref}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--auth-accent,#FF6B35)] font-bold hover:underline"
        >
          <FiArrowLeft className="text-xs" /> Back to Sign In
        </Link>
      </div>
    </TwoPanelAuthLayout>
  );
}
