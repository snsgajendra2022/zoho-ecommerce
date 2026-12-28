"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import apiClient, { isSellerAuthenticated } from "@/lib/api";
import {
  FiMail,
  FiLock,
  FiUser,
  FiArrowRight,
  FiShoppingBag,
  FiCheck,
  FiCheckCircle,
  FiKey,
} from "react-icons/fi";
import { motion } from "framer-motion";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

const OTP_LENGTH = 6;
const DEFAULT_RESEND_SECONDS = 60;
const DEFAULT_EXPIRES_SECONDS = 600;
const RATE_LIMIT_SECONDS = 60;

type Step = "form" | "otp";

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${"*".repeat(Math.max(1, user.length - visible.length))}@${domain}`;
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getStatusFallback(status: number, context: "send" | "verify"): string {
  switch (status) {
    case 400:
      return context === "verify"
        ? "Invalid or wrong verification code. Please check and try again."
        : "Invalid registration details. Please check your inputs and try again.";
    case 409:
      return "Email, username, or store name is already taken.";
    case 410:
      return "Your verification code has expired. Please resend a new code.";
    case 429:
      return context === "verify"
        ? "Too many wrong attempts. Please wait 60 seconds or request a new code."
        : "Too many requests. Please wait 60 seconds before trying again.";
    default:
      return context === "verify"
        ? "Verification failed. Please check your code and try again."
        : "Could not send verification code. Please try again.";
  }
}

function getApiErrorMessage(res: Response, data: any, context: "send" | "verify"): string {
  const serverMsg =
    data?.errorMessage ||
    data?.errorDescription ||
    data?.error ||
    data?.message ||
    (res.status >= 400 ? null : data?.statusDescription);
  if (typeof serverMsg === "string" && serverMsg.trim()) {
    return serverMsg.trim();
  }
  return getStatusFallback(res.status, context);
}

const SellerRegisterForm = () => {
  const router = useRouter();
  const [step, setStep] = useState<Step>("form");
  const [storeName, setStoreName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [expiresIn, setExpiresIn] = useState(0);
  const [sendCooldown, setSendCooldown] = useState(0);
  const [verifyCooldown, setVerifyCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && isSellerAuthenticated()) {
      router.replace("/admin");
    }
  }, [router]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  useEffect(() => {
    if (expiresIn <= 0) return;
    const t = setTimeout(() => setExpiresIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [expiresIn]);

  useEffect(() => {
    if (sendCooldown <= 0) return;
    const t = setTimeout(() => setSendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sendCooldown]);

  useEffect(() => {
    if (verifyCooldown <= 0) return;
    const t = setTimeout(() => setVerifyCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [verifyCooldown]);

  const isValidEmail = (val: string) => /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(val);

  const passwordRules = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
  ];

  const allRulesMet = passwordRules.every((r) => r.met);

  const isSuccessResponse = (res: Response, data: any) =>
    res.ok && (data?.statusCode === 200 || data?.statusCode === 0);

  const sendOtp = async (
    cleanEmail: string,
    cleanUsername: string,
    cleanStoreName: string,
    source: "form" | "resend"
  ): Promise<{ ok: boolean; resendAfter: number; expiresAfter: number }> => {
    const res = await apiClient.post(
      "/auth/seller/signup/otp/send",
      {
        email: cleanEmail,
        username: cleanUsername,
        storeName: cleanStoreName,
      },
      {
        authType: "seller",
        redirectOn401: false,
      }
    );

    const data = await res.json().catch(() => null);

    if (isSuccessResponse(res, data)) {
      const payloadData = data?.data ?? data ?? {};
      const resendAfter =
        typeof payloadData.resendAfterSeconds === "number" && payloadData.resendAfterSeconds >= 0
          ? payloadData.resendAfterSeconds
          : DEFAULT_RESEND_SECONDS;
      const expiresAfter =
        typeof payloadData.expiresInSeconds === "number" && payloadData.expiresInSeconds > 0
          ? payloadData.expiresInSeconds
          : DEFAULT_EXPIRES_SECONDS;
      return { ok: true, resendAfter, expiresAfter };
    }

    const msg = getApiErrorMessage(res, data, "send");

    if (res.status === 409) {
      setOtp("");
      setResendIn(0);
      setExpiresIn(0);
      setStep("form");
    } else if (res.status === 429) {
      if (source === "resend") {
        setResendIn(RATE_LIMIT_SECONDS);
      } else {
        setSendCooldown(RATE_LIMIT_SECONDS);
      }
    }

    setError(msg);
    toast.error(msg);
    return { ok: false, resendAfter: 0, expiresAfter: 0 };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || sendCooldown > 0) return;

    const cleanStoreName = storeName.trim();
    const cleanEmail = email.trim();
    const cleanUsername = username.trim();
    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();

    if (!cleanStoreName) {
      setError("Store Name is required");
      toast.error("Store Name is required");
      return;
    }

    if (!cleanFirstName || !cleanLastName) {
      setError("First and Last name are required");
      toast.error("First and Last name are required");
      return;
    }

    if (!cleanUsername) {
      setError("Username is required");
      toast.error("Username is required");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setError("Please provide a valid email address");
      toast.error("Please provide a valid email address");
      return;
    }

    if (!allRulesMet) {
      setError("Password must be at least 8 characters and include uppercase, lowercase, and a number");
      toast.error("Password does not meet requirements");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await sendOtp(cleanEmail, cleanUsername, cleanStoreName, "form");
      if (result.ok) {
        setOtp("");
        setVerifyCooldown(0);
        setResendIn(result.resendAfter);
        setExpiresIn(result.expiresAfter);
        setStep("otp");
        toast.success("Verification code sent to your email");
      }
    } catch {
      const msg = "Network error. Please check your connection and try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || isLoading) return;
    setError("");
    setIsLoading(true);

    try {
      const result = await sendOtp(email.trim(), username.trim(), storeName.trim(), "resend");
      if (result.ok) {
        setOtp("");
        setVerifyCooldown(0);
        setResendIn(result.resendAfter);
        setExpiresIn(result.expiresAfter);
        toast.success("A new code has been sent");
      }
    } catch {
      const msg = "Network error. Unable to resend code. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || verifyCooldown > 0) return;

    if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(otp)) {
      const msg = `Enter the ${OTP_LENGTH}-digit code from the email`;
      setError(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const cleanStoreName = storeName.trim();
      const cleanEmail = email.trim();
      const cleanUsername = username.trim();
      const cleanFirstName = firstName.trim();
      const cleanLastName = lastName.trim();

      const payload = {
        email: cleanEmail,
        password,
        username: cleanUsername,
        firstName: cleanFirstName,
        lastName: cleanLastName,
        name: `${cleanFirstName} ${cleanLastName}`.trim(),
        storeName: cleanStoreName,
        otp,
      };

      const res = await apiClient.post("/auth/seller/signup", payload, {
        authType: "seller",
        redirectOn401: false,
      });

      const data = await res.json().catch(() => null);

      if (isSuccessResponse(res, data)) {
        setShowSuccessModal(true);
      } else {
        const msg = getApiErrorMessage(res, data, "verify");
        if (res.status === 409) {
          setOtp("");
          setResendIn(0);
          setExpiresIn(0);
          setVerifyCooldown(0);
          setStep("form");
        } else if (res.status === 410) {
          setOtp("");
          setExpiresIn(0);
        } else if (res.status === 429) {
          setVerifyCooldown(RATE_LIMIT_SECONDS);
        }
        setError(msg);
        toast.error(msg);
      }
    } catch {
      const msg = "Network error. Unable to verify code. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeDetails = () => {
    if (isLoading) return;
    setError("");
    setOtp("");
    setResendIn(0);
    setExpiresIn(0);
    setVerifyCooldown(0);
    setStep("form");
  };

  return (
    <>
      <TwoPanelAuthLayout
        portalBadge="Seller Onboarding"
        leftHeadline="Start your online business."
        leftDescription="Create your merchant account, connect with Zoho, and manage your stores, products, and orders from one place."
        formCardMaxWidthClass="max-w-[440px]"
        backLink={{ href: "/admin/login", label: "← Back to Seller Sign In" }}
      >
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-black text-[#111B3C] tracking-tight font-display">
            {step === "otp" ? "Verify Your Email" : "Create Seller Account"}
          </h1>
          <p className="text-xs text-[#737B8C] mt-1.5">
            {step === "otp"
              ? `We sent a ${OTP_LENGTH}-digit code to ${maskEmail(email.trim())}.`
              : "Enter your business details to set up your store account."}
          </p>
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

        {step === "form" ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <AuthInput
              id="seller-store-name"
              label="Store or Business Name"
              type="text"
              required
              disabled={isLoading}
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g. Apex Hardware"
              icon={FiShoppingBag}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AuthInput
                id="seller-first-name"
                label="First Name"
                type="text"
                required
                disabled={isLoading}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                icon={FiUser}
              />
              <AuthInput
                id="seller-last-name"
                label="Last Name"
                type="text"
                required
                disabled={isLoading}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                icon={FiUser}
              />
            </div>

            <AuthInput
              id="seller-email"
              label="Email Address"
              type="email"
              required
              disabled={isLoading}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (!username && e.target.value.includes("@")) {
                  const suggested = e.target.value.split("@")[0].replace(/[^a-zA-Z0-9_-]/g, "");
                  setUsername(suggested);
                }
              }}
              placeholder="seller@domain.com"
              icon={FiMail}
            />

            <AuthInput
              id="seller-username"
              label="Username"
              type="text"
              required
              disabled={isLoading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              icon={FiUser}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AuthPasswordInput
                id="seller-password"
                label="Password"
                required
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                icon={FiLock}
                showPassword={showPassword}
                onToggleShow={() => setShowPassword((prev) => !prev)}
              />

              <AuthPasswordInput
                id="seller-confirm-password"
                label="Confirm Password"
                required
                disabled={isLoading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                icon={FiLock}
                showPassword={showConfirm}
                onToggleShow={() => setShowConfirm((prev) => !prev)}
              />
            </div>

            {password && (
              <div className="p-2.5 bg-[#F6F8FC] rounded-xl border border-[#E5E7EB] space-y-1">
                <p className="text-[11px] font-bold text-[#111B3C]">Requirements:</p>
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  {passwordRules.map((rule, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-1.5 ${
                        rule.met ? "text-emerald-700 font-semibold" : "text-[#737B8C]"
                      }`}
                    >
                      <FiCheck className={`text-xs ${rule.met ? "text-emerald-600" : "text-gray-300"}`} />
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <AuthSubmitButton
              isLoading={isLoading}
              disabled={sendCooldown > 0}
              loadingText="Sending Verification Code..."
              icon={FiArrowRight}
              className="mt-3"
            >
              {sendCooldown > 0 ? `Try again in ${sendCooldown}s` : "Create Account"}
            </AuthSubmitButton>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} className="space-y-4" noValidate>
            <AuthInput
              id="seller-register-otp"
              label="Verification Code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={OTP_LENGTH}
              autoFocus
              disabled={isLoading}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
                if (pasted) {
                  e.preventDefault();
                  setOtp(pasted);
                }
              }}
              placeholder={"•".repeat(OTP_LENGTH)}
              icon={FiKey}
              className="tracking-[0.5em] font-bold text-center"
            />
            <p className="text-[11px] text-[var(--auth-muted,#737B8C)]">
              {expiresIn > 0
                ? `Code expires in ${formatCountdown(expiresIn)}. Check your spam folder if it does not arrive.`
                : "This code has expired. Please resend a new code."}
            </p>
            <AuthSubmitButton
              isLoading={isLoading}
              disabled={verifyCooldown > 0}
              loadingText="Verifying & Creating Account..."
              icon={FiArrowRight}
              className="mt-1"
            >
              {verifyCooldown > 0 ? `Try again in ${verifyCooldown}s` : "Verify & Create Account"}
            </AuthSubmitButton>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={handleChangeDetails}
                disabled={isLoading}
                className="text-[var(--auth-muted,#737B8C)] hover:text-[var(--auth-ink,#111B3C)] font-semibold disabled:opacity-50"
              >
                Change details
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={isLoading || resendIn > 0}
                className="font-bold text-[var(--auth-accent,#FF6B35)] hover:underline disabled:opacity-50 disabled:no-underline"
              >
                {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-[#E5E7EB] text-center space-y-2 text-xs text-[#737B8C]">
          <p>
            Already have an account?{" "}
            <Link href="/admin/login" className="font-bold text-[#FF6B35] hover:underline">
              Sign In
            </Link>
          </p>
          <p>
            <Link href="/register" className="text-[#111B3C] font-semibold hover:underline">
              Customer Sign Up →
            </Link>
          </p>
        </div>
      </TwoPanelAuthLayout>

      {showSuccessModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="seller-signup-success-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm rounded-2xl bg-white border border-[#E5E7EB] p-6 shadow-xl text-center space-y-4"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <FiCheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="space-y-1.5">
              <h2
                id="seller-signup-success-title"
                className="text-lg font-black text-[#111B3C] font-display"
              >
                Seller account created successfully
              </h2>
              <p className="text-xs text-[#737B8C]">
                Please sign in with your credentials to access your seller dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/admin/login")}
              className="w-full py-2.5 px-4 rounded-xl bg-[#111B3C] hover:bg-[#1a2754] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              OK
            </button>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default function SellerRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FC]">
          <div className="w-10 h-10 border-4 border-[#E5E7EB] border-t-[#111B3C] rounded-full animate-spin" />
        </div>
      }
    >
      <SellerRegisterForm />
    </Suspense>
  );
}
