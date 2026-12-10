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
} from "react-icons/fi";
import { motion } from "framer-motion";
import { TwoPanelAuthLayout } from "@/components/auth/TwoPanelAuthLayout";
import { AuthInput, AuthPasswordInput, AuthSubmitButton } from "@/components/auth/AuthFormComponents";

const SellerRegisterForm = () => {
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && isSellerAuthenticated()) {
      router.replace("/admin");
    }
  }, [router]);

  const isValidEmail = (val: string) => /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(val);

  const passwordRules = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
  ];

  const allRulesMet = passwordRules.every((r) => r.met);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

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
      const payload = {
        email: cleanEmail,
        password: password,
        username: cleanUsername,
        firstName: cleanFirstName,
        lastName: cleanLastName,
        name: `${cleanFirstName} ${cleanLastName}`.trim(),
        storeName: cleanStoreName,
      };

      let res = await apiClient.post("/auth/signup", payload, {
        authType: "seller",
        redirectOn401: false,
      });

      if (!res.ok && res.status === 404) {
        res = await apiClient.post("/auth/seller/signup", payload, {
          authType: "seller",
          redirectOn401: false,
        });
      }

      const data = await res.json().catch(() => null);

      if (res.ok && (data?.statusCode === 200 || data?.statusCode === 0 || !!data?.data || !!data?.access_token || !data?.error)) {
        // Do NOT automatically log in the seller or create a session
        toast.success("Registration successful. Please log in with your credentials.");
        router.push("/admin/login");
      } else {
        const msg =
          data?.errorMessage ||
          data?.error ||
          data?.message ||
          data?.statusDescription ||
          "Registration failed. Please check your information and try again.";
        setError(msg);
        toast.error(msg);
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error("Seller registration error:", err);
      const msg = err?.message || "Unable to connect to seller registration service";
      setError(msg);
      toast.error(msg);
      setIsLoading(false);
    }
  };

  return (
    <TwoPanelAuthLayout
      portalBadge="Seller Onboarding"
      leftHeadline="Start your online business."
      leftDescription="Create your merchant account, connect with Zoho, and manage your stores, products, and orders from one place."
      formCardMaxWidthClass="max-w-[440px]"
      backLink={{ href: "/admin/login", label: "← Back to Seller Sign In" }}
    >
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-[#111B3C] tracking-tight font-display">
          Create Seller Account
        </h1>
        <p className="text-xs text-[#737B8C] mt-1.5">
          Enter your business details to set up your store account.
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
                  className={`flex items-center gap-1.5 ${rule.met ? "text-emerald-700 font-semibold" : "text-[#737B8C]"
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
          loadingText="Creating Seller Account..."
          icon={FiArrowRight}
          className="mt-3"
        >
          Create Seller Account
        </AuthSubmitButton>
      </form>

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
