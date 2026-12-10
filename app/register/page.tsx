"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import {
  FiUser,
  FiMail,
  FiLock,
  FiArrowRight,
  FiCheck,
} from "react-icons/fi";
import { motion } from "framer-motion";
import { useStoreAuthRoute } from "@/lib/useStoreAuthRoute";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

const RegisterForm = () => {
  const router = useRouter();
  useStoreAuthRoute("register");
  const searchParams = useSearchParams();
  const storeSlug = (useParams()?.storeSlug as string) || "";
  const base = storeSlug ? `/${storeSlug}` : "";
  const { status: sessionStatus } = useSession();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      router.replace("/");
    }
  }, [sessionStatus, router]);

  const isValidEmail = (emailStr: string) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    return emailRegex.test(emailStr);
  };

  const passwordRules = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
    { label: "One special character", met: /[^A-Za-z0-9]/.test(password) },
  ];

  const allRulesMet = passwordRules.every((r) => r.met);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanUser = username.trim() || email.split("@")[0].replace(/[^a-zA-Z0-9_-]/g, "");
    const cleanEmail = email.trim();

    if (!cleanFirst || !cleanLast) {
      setError("Please provide your first and last name");
      toast.error("Please provide your first and last name");
      setIsLoading(false);
      return;
    }

    if (!cleanUser) {
      setError("Please provide a username");
      toast.error("Please provide a username");
      setIsLoading(false);
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setError("Email is invalid");
      toast.error("Email is invalid");
      setIsLoading(false);
      return;
    }

    if (!allRulesMet) {
      const msg = "Password must contain at least 8 characters, an uppercase letter, lowercase letter, number, and special character";
      setError(msg);
      toast.error(msg);
      setIsLoading(false);
      return;
    }

    if (confirmPassword !== password) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        email: cleanEmail,
        password,
        username: cleanUser,
        firstName: cleanFirst,
        lastName: cleanLast,
      };

      const res = await apiClient.post("/auth/signup", payload);
      const data = await res.json().catch(() => ({}));
      setIsLoading(false);

      if (res.ok || data?.statusCode === 200 || data?.statusCode === 0) {
        setError("");
        toast.success(data?.successMessage || "Account created! Please sign in. 🎉");
        const callbackUrl = searchParams.get("callbackUrl");
        router.push(callbackUrl ? `${base}/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : `${base}/login`);
      } else {
        const msg = data.details?.map((e: any) => e.message).join(", ") || data.error || data.statusDescription || "Registration failed";
        setError(msg);
        toast.error(msg);
      }
    } catch {
      setIsLoading(false);
      setError("Something went wrong. Please try again.");
      toast.error("Something went wrong");
    }
  };

  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--auth-soft,#F6F8FC)]">
        <div className="w-10 h-10 border-4 border-[var(--auth-line,#E5E7EB)] border-t-[var(--auth-ink,#111B3C)] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <TwoPanelAuthLayout
      portalBadge="Customer Registration"
      leftHeadline="Create your customer account."
      leftDescription="Register to view order histories and access your shopper account."
      formCardMaxWidthClass="max-w-[440px]"
      backLink={{ href: `${base}/login`, label: "← Back to Sign In" }}
    >
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-[var(--auth-ink,#111B3C)] tracking-tight font-display">
          Create Account
        </h1>
        <p className="text-xs text-[var(--auth-muted,#737B8C)] mt-1.5">
          Enter your details to create a free shopper account.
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <AuthInput
            id="customer-first-name"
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
            id="customer-last-name"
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
          id="customer-email"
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
          placeholder="name@example.com"
          icon={FiMail}
        />

        <AuthInput
          id="customer-username"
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
            id="customer-password"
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
            id="customer-confirm-password"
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
          <div className="p-2.5 bg-[var(--auth-soft,#F6F8FC)] rounded-xl border border-[var(--auth-line,#E5E7EB)] space-y-1">
            <p className="text-[11px] font-bold text-[var(--auth-ink,#111B3C)]">Requirements:</p>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              {passwordRules.map((rule, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-1.5 ${
                    rule.met ? "text-emerald-700 font-semibold" : "text-[var(--auth-muted,#737B8C)]"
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
          loadingText="Creating Account..."
          icon={FiArrowRight}
          className="mt-3"
        >
          Create Account
        </AuthSubmitButton>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--auth-line,#E5E7EB)] text-center space-y-2 text-xs text-[var(--auth-muted,#737B8C)]">
        <p>
          Already have an account?{" "}
          <Link href={`${base}/login`} className="font-bold text-[var(--auth-accent,#FF6B35)] hover:underline">
            Sign In
          </Link>
        </p>
        <p>
          <Link href="/admin/register" className="text-[var(--auth-ink,#111B3C)] font-semibold hover:underline">
            Want to sell on our platform? Seller Sign Up →
          </Link>
        </p>
      </div>
    </TwoPanelAuthLayout>
  );
};

const RegisterPage = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--auth-soft,#F6F8FC)] flex items-center justify-center text-xs text-[var(--auth-muted,#737B8C)]">
          <div className="w-10 h-10 border-4 border-[var(--auth-line,#E5E7EB)] border-t-[var(--auth-ink,#111B3C)] rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
};

export default RegisterPage;
