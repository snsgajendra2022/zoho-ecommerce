"use client";

// Forgot password with an email OTP, used by both portals:
//   customers: /{storeSlug}/forgot-password      (store theme)
//   sellers:   /forgot-password?portal=seller     (platform theme)
//
// Step 1  email     → POST /password/otp/send    { email, portal, storeSlug }
// Step 2  6-digit   → POST /password/otp/verify  { email, otp, portal, storeSlug } → { resetToken }
// Step 3  password  → POST /password/reset       { resetToken, newPassword, newPasswordVerify }
//
// The reset token lives only in this page's memory: never in the URL or storage.

import Link from "next/link";
import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import { customerLogout, sellerLogout } from "@/lib/authManager";
import { useLastStore } from "@/lib/useLastStore";
import { useStoreAuthRoute } from "@/lib/useStoreAuthRoute";
import { FiMail, FiArrowRight, FiArrowLeft, FiCheckCircle, FiKey, FiLock } from "react-icons/fi";
import { motion } from "framer-motion";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

type Step = "email" | "otp" | "password" | "done";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordForm />
    </Suspense>
  );
}

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${"*".repeat(Math.max(1, user.length - visible.length))}@${domain}`;
}

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const isSeller = searchParams.get("portal") === "seller";
  const storeSlug = (useParams()?.storeSlug as string) || "";
  const portal = isSeller ? "seller" : "customer";
  const scope = { portal, storeSlug: isSeller ? undefined : storeSlug || undefined };
  // Sellers go back to the seller sign-in; customers to their store's sign-in
  const loginHref = isSeller ? "/admin/login" : storeSlug ? `/${storeSlug}/login` : "/login";
  useStoreAuthRoute("forgot-password", !isSeller);

  // A customer code belongs to a store. Without one in the address, go to the last store visited.
  const router = useRouter();
  const lastSlug = useLastStore(null, null).storeSlug;
  const needsStore = !isSeller && !storeSlug;
  useEffect(() => {
    if (needsStore && lastSlug) router.replace(`/${lastSlug}/forgot-password`);
  }, [needsStore, lastSlug, router]);

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordVerify, setNewPasswordVerify] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordVerify, setShowPasswordVerify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // Returns true when the backend accepted the code request. It answers 200 whether or
  // not the account exists, so showing other errors does not reveal registered emails.
  const sendOtp = async (address: string): Promise<boolean> => {
    const res = await apiClient.post(
      "/password/otp/send",
      { email: address, ...scope },
      { redirectOn401: false }
    );
    if (res.status === 429) {
      setError(await apiError(res, "Too many requests. Please wait a few minutes and try again."));
      return false;
    }
    if (res.status === 503) {
      setError("Could not reach the server. Please try again.");
      return false;
    }
    if (!res.ok) {
      setError(await apiError(res, "Could not send the code. Please try again."));
      return false;
    }
    return true;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const value = email.trim().toLowerCase();
    if (!value || !/^\S+@\S+\.\S+$/.test(value)) {
      setError("Please enter the email address you registered with");
      return;
    }
    if (needsStore) {
      setError("Please open your store and use Forgot Password on its sign-in page.");
      return;
    }
    setBusy(true);
    try {
      if (await sendOtp(value)) {
        setEmail(value);
        setOtp("");
        setStep("otp");
        setResendIn(RESEND_SECONDS);
        toast.success("Code sent");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || busy) return;
    setError(null);
    setBusy(true);
    try {
      if (await sendOtp(email)) {
        setOtp("");
        setResendIn(RESEND_SECONDS);
        toast.success("A new code has been sent");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(otp)) {
      setError(`Enter the ${OTP_LENGTH}-digit code from the email`);
      return;
    }
    setBusy(true);
    try {
      const res = await apiClient.post(
        "/password/otp/verify",
        { email, otp, ...scope },
        { redirectOn401: false }
      );
      const data = res.ok ? await res.json().catch(() => null) : null;
      const token = data?.data?.resetToken || data?.resetToken || "";
      if (res.ok && token) {
        setResetToken(String(token));
        setOtp("");
        setStep("password");
      } else if (res.ok) {
        setError("Something went wrong. Please request a new code.");
      } else {
        setError(await apiError(res, "The code is wrong or has expired. Please try again or request a new code."));
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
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
    setBusy(true);
    try {
      const res = await apiClient.post(
        "/password/reset",
        { resetToken, newPassword, newPasswordVerify },
        { redirectOn401: false }
      );
      if (res.ok) {
        // The backend ends older logins on a password change, so drop the saved one too
        await (isSeller ? sellerLogout("") : customerLogout(""));
        setResetToken("");
        setNewPassword("");
        setNewPasswordVerify("");
        setStep("done");
        toast.success("Password updated");
        setTimeout(() => {
          window.location.href = loginHref;
        }, 2000);
      } else if (res.status === 401) {
        // Token expired or already used: start again
        setError(await apiError(res, "Your session has expired. Please request a new code."));
        setResetToken("");
        setStep("email");
      } else if (res.status === 400) {
        // Password rule problems: the token is still good, so the user can fix them here
        setError(await apiError(res, "This password cannot be used. Please choose another."));
      } else {
        setError("Could not update the password. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const startOver = () => {
    setError(null);
    setOtp("");
    setResetToken("");
    setResendIn(0);
    setStep("email");
  };

  const titles: Record<Step, [string, string]> = {
    email: ["Forgot Password", "Enter your registered email and we will send you a 6-digit code."],
    otp: ["Enter Verification Code", `We sent a ${OTP_LENGTH}-digit code to ${maskEmail(email)} if an account exists for it.`],
    password: ["Create New Password", "Enter and confirm your new password."],
    done: ["Password updated", "You can now sign in with your new password."],
  };
  const [title, subtitle] = titles[step];
  const stepIndex = { email: 0, otp: 1, password: 2, done: 3 }[step];

  return (
    <TwoPanelAuthLayout
      portalBadge="Account Recovery"
      leftHeadline="Reset your account password."
      leftDescription="We will email a one-time code to the address you registered with."
      formCardMaxWidthClass="max-w-[400px]"
      backLink={{ href: loginHref, label: "← Back to Sign In" }}
    >
      {step !== "done" && (
        <div className="flex items-center justify-center gap-2 mb-5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i <= stepIndex ? "w-8 bg-[var(--auth-accent,#FF6B35)]" : "w-4 bg-[#E5E7EB]"
              }`}
            />
          ))}
        </div>
      )}

      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-[var(--auth-ink,#111B3C)] tracking-tight font-display">{title}</h1>
        <p className="text-xs text-[var(--auth-muted,#737B8C)] mt-1.5">{subtitle}</p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2"
        >
          <span className="text-sm">⚠️</span>
          <span className="leading-snug">{error}</span>
        </motion.div>
      )}

      {step === "email" && (
        <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
          <AuthInput
            id="forgot-email"
            label="Registered Email Address"
            type="email"
            autoComplete="email"
            disabled={busy}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            icon={FiMail}
          />
          <AuthSubmitButton isLoading={busy} loadingText="Sending code..." icon={FiArrowRight} className="mt-3">
            Send Code
          </AuthSubmitButton>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleOtpSubmit} className="space-y-4" noValidate>
          <AuthInput
            id="forgot-otp"
            label="Verification Code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            autoFocus
            disabled={busy}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
            placeholder={"•".repeat(OTP_LENGTH)}
            icon={FiKey}
            className="tracking-[0.5em] font-bold text-center"
          />
          <p className="text-[11px] text-[var(--auth-muted,#737B8C)]">
            The code is valid for 10 minutes. Check your spam folder if it does not arrive.
          </p>
          <AuthSubmitButton isLoading={busy} loadingText="Verifying..." icon={FiArrowRight} className="mt-1">
            Verify Code
          </AuthSubmitButton>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={startOver}
              disabled={busy}
              className="text-[var(--auth-muted,#737B8C)] hover:text-[var(--auth-ink,#111B3C)] font-semibold disabled:opacity-50"
            >
              Change email
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={busy || resendIn > 0}
              className="font-bold text-[var(--auth-accent,#FF6B35)] hover:underline disabled:opacity-50 disabled:no-underline"
            >
              {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
            </button>
          </div>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <AuthPasswordInput
            id="new-password"
            label="New Password *"
            required
            autoComplete="new-password"
            autoFocus
            disabled={busy}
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
            autoComplete="new-password"
            disabled={busy}
            value={newPasswordVerify}
            onChange={(e) => setNewPasswordVerify(e.target.value)}
            placeholder="Re-enter new password"
            icon={FiLock}
            showPassword={showPasswordVerify}
            onToggleShow={() => setShowPasswordVerify((prev) => !prev)}
          />
          <AuthSubmitButton isLoading={busy} loadingText="Updating Password..." icon={FiArrowRight} className="mt-3">
            Reset Password
          </AuthSubmitButton>
        </form>
      )}

      {step === "done" && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-start gap-2">
          <FiCheckCircle className="text-base text-emerald-600 flex-shrink-0 mt-0.5" />
          <span className="leading-snug">Your password has been changed. Taking you to sign in...</span>
        </div>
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
