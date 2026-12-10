"use client";

import Link from "next/link";
import React, { Suspense, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import { useStoreAuthRoute } from "@/lib/useStoreAuthRoute";
import { FiLock, FiArrowRight, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import { motion } from "framer-motion";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  // The token comes from the link in the email
  const token = (searchParams.get("token") || "").trim();
  const isSeller = searchParams.get("portal") === "seller";
  const storeSlug = (useParams()?.storeSlug as string) || "";
  const loginHref = isSeller ? "/admin/login" : storeSlug ? `/${storeSlug}/login` : "/login";
  const forgotHref = isSeller ? "/forgot-password?portal=seller" : storeSlug ? `/${storeSlug}/forgot-password` : "/forgot-password";
  useStoreAuthRoute("reset-password", !isSeller);

  const [newPassword, setNewPassword] = useState("");
  const [newPasswordVerify, setNewPasswordVerify] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordVerify, setShowPasswordVerify] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== newPasswordVerify) {
      setError("Passwords do not match");
      return;
    }

    setIsResetting(true);
    try {
      const res = await apiClient.post("/password/reset", { resetToken: token, newPassword, newPasswordVerify });
      if (res.ok) {
        setDone(true);
        toast.success("Password updated");
        setTimeout(() => {
          window.location.href = loginHref;
        }, 2000);
      } else {
        setError(await apiError(res, "This link is invalid or has expired. Please request a new one."));
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <TwoPanelAuthLayout
      portalBadge="Account Recovery"
      leftHeadline="Choose a new password."
      leftDescription="Pick a strong password you have not used elsewhere."
      formCardMaxWidthClass="max-w-[400px]"
      backLink={{ href: loginHref, label: "← Back to Sign In" }}
    >
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-[var(--auth-ink,#111B3C)] tracking-tight font-display">
          {done ? "Password updated" : "Create New Password"}
        </h1>
        <p className="text-xs text-[var(--auth-muted,#737B8C)] mt-1.5">
          {done ? "You can now sign in with your new password." : "Enter and confirm your new password."}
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

      {done ? (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-start gap-2">
          <FiCheckCircle className="text-base text-emerald-600 flex-shrink-0 mt-0.5" />
          <span className="leading-snug">Your password has been changed. Taking you to sign in...</span>
        </div>
      ) : !token ? (
        <div className="space-y-4 text-center">
          <p className="text-sm text-[var(--auth-muted,#737B8C)]">
            This reset link is incomplete. Please open the link from your email again, or request a new one.
          </p>
          <Link href={forgotHref} className="inline-block text-xs font-bold text-[var(--auth-accent,#FF6B35)] hover:underline">
            Request a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthPasswordInput
            id="new-password"
            label="New Password *"
            required
            disabled={isResetting}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min. 8 characters"
            icon={FiLock}
            showPassword={showPassword}
            onToggleShow={() => setShowPassword((prev) => !prev)}
          />

          <AuthPasswordInput
            id="new-password-verify"
            label="Confirm New Password *"
            required
            disabled={isResetting}
            value={newPasswordVerify}
            onChange={(e) => setNewPasswordVerify(e.target.value)}
            placeholder="Re-enter new password"
            icon={FiLock}
            showPassword={showPasswordVerify}
            onToggleShow={() => setShowPasswordVerify((prev) => !prev)}
          />

          <AuthSubmitButton isLoading={isResetting} loadingText="Updating Password..." icon={FiArrowRight} className="mt-3">
            Reset Password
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
