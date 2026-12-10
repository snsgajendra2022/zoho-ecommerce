"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiPackage,
  FiMapPin,
  FiLogOut,
  FiShield,
  FiArrowRight,
  FiSave,
  FiAlertCircle,
  FiCheckCircle,
  FiRefreshCw,
} from "react-icons/fi";
import {
  authLogout,
  getCustomerToken,
  handleCustomerUnauthorized,
} from "@/lib/api";
import shippingApi, { ShippingAddress } from "@/lib/shippingApi";
import {
  CustomerProfile,
  getCustomerProfile,
  updateCustomerProfile,
} from "@/lib/customerProfileApi";
import toast from "react-hot-toast";

interface ProfileFormErrors {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  phone?: string;
}

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const PHONE_CHARS_REGEX = /^[+]?[\d\s\-()]+$/;

const EMPTY_PROFILE: CustomerProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  username: "",
};

const ProfilePage = () => {
  const { status: sessionStatus } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<CustomerProfile>(EMPTY_PROFILE);
  const [formState, setFormState] = useState<CustomerProfile>(EMPTY_PROFILE);
  const [fieldErrors, setFieldErrors] = useState<ProfileFormErrors>({});
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadProfileData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const [profileRes, addrRes] = await Promise.all([
        getCustomerProfile(),
        shippingApi.getShippingAddresses(),
      ]);

      if (profileRes.status === 401 || addrRes.status === 401) {
        handleCustomerUnauthorized("/profile");
        return;
      }

      if (!profileRes.ok || !profileRes.profile) {
        const errMsg = profileRes.error || "Failed to load customer profile.";
        setLoadError(errMsg);
        toast.error(errMsg);
      } else {
        setProfile(profileRes.profile);
        setFormState(profileRes.profile);
      }

      if (addrRes.ok && Array.isArray(addrRes.addresses)) {
        setAddresses(addrRes.addresses);
      }
    } catch (err: any) {
      const errMsg = err?.message || "Failed to load profile details.";
      setLoadError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionStatus === "loading") return;

    const token = getCustomerToken();
    const isAuthenticated = sessionStatus === "authenticated" || Boolean(token);

    if (!isAuthenticated) {
      toast.error("Please sign in to view your profile");
      router.replace("/login?redirect=/profile");
      return;
    }

    loadProfileData();
  }, [sessionStatus, router, loadProfileData]);

  const validateForm = (values: CustomerProfile): ProfileFormErrors => {
    const errors: ProfileFormErrors = {};
    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const username = values.username.trim();
    const email = values.email.trim();
    const phone = values.phone.trim();

    if (!firstName) {
      errors.firstName = "First name is required.";
    }
    if (!lastName) {
      errors.lastName = "Last name is required.";
    }
    if (!username) {
      errors.username = "Username is required.";
    }
    if (!email) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!phone) {
      errors.phone = "Phone number is required.";
    } else {
      const digitCount = phone.replace(/\D/g, "").length;
      if (!PHONE_CHARS_REGEX.test(phone) || digitCount < 7 || digitCount > 15) {
        errors.phone = "Please enter a valid phone number (7–15 digits).";
      }
    }

    return errors;
  };

  const handleFieldChange = (field: keyof ProfileFormErrors, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
    if (submitSuccess) setSubmitSuccess(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setSubmitError(null);
    setSubmitSuccess(null);

    const errors = validateForm(formState);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const res = await updateCustomerProfile({
        firstName: formState.firstName.trim(),
        lastName: formState.lastName.trim(),
        username: formState.username.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
      });

      if (res.status === 401) {
        handleCustomerUnauthorized("/profile");
        return;
      }

      if (!res.ok || !res.profile) {
        const errMsg = res.error || "Failed to update profile.";
        setSubmitError(errMsg);
        toast.error(errMsg);
        return;
      }

      setProfile(res.profile);
      setFormState(res.profile);
      const successMsg = res.message || "Profile updated successfully.";
      setSubmitSuccess(successMsg);
      toast.success(successMsg);
    } catch (err: any) {
      const errMsg = err?.message || "Network error updating profile.";
      setSubmitError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await authLogout();
    window.dispatchEvent(new CustomEvent("auth:change"));
    toast.success("Logged out successfully");
    if (sessionStatus === "authenticated") {
      await signOut({ redirect: false });
    }
    router.replace("/login");
  };

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const displayName = fullName || profile.username || profile.userLoginId || "Customer";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <SectionTitle title="My Profile" path="Home / Account / Profile" />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] shadow-xs">
            <div className="w-8 h-8 border-3 border-[var(--border-color)] border-t-[var(--btn-primary)] rounded-full animate-spin mb-3" />
            <p className="text-xs text-[var(--text-secondary)]">Loading profile details...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {loadError && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-700"
              >
                <div className="flex items-center gap-2 font-medium">
                  <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{loadError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadProfileData}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-red-200 hover:bg-red-100 text-red-700 font-bold text-xs self-start sm:self-auto"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* Header Card */}
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[var(--btn-primary)] text-[var(--btn-primary-text)] flex items-center justify-center text-xl font-black shadow-sm">
                  {avatarInitial}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[var(--text-primary)]">{displayName}</h1>
                  {profile.email && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex items-center gap-1.5">
                      <FiMail className="w-3.5 h-3.5" />
                      <span>{profile.email}</span>
                    </p>
                  )}
                  {profile.phone && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex items-center gap-1.5">
                      <FiPhone className="w-3.5 h-3.5" />
                      <span>{profile.phone}</span>
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <FiShield className="w-3 h-3" />
                      Active Customer
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Link
                  href="/orders"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--btn-primary)] text-[var(--text-primary)] text-xs font-bold rounded-xl transition-all shadow-2xs"
                >
                  <FiPackage className="w-4 h-4" />
                  <span>My Orders</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-[#DC2626] border border-red-200 text-xs font-bold rounded-xl transition-all shadow-2xs"
                >
                  <FiLogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {/* Grid Information */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Editable Profile Details */}
              <div className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 shadow-xs">
                <h2 className="text-sm font-bold text-[var(--text-primary)] pb-3 border-b border-[var(--border-color)] flex items-center gap-2">
                  <FiUser className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span>Account Information</span>
                </h2>

                <form onSubmit={handleSaveProfile} noValidate className="mt-5 space-y-4">
                  {submitError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2"
                    >
                      <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {submitSuccess && (
                    <div
                      role="status"
                      className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2"
                    >
                      <FiCheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                      <span>{submitSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="profile-firstName" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                        First Name
                      </label>
                      <input
                        id="profile-firstName"
                        type="text"
                        disabled={isSaving}
                        value={formState.firstName}
                        onChange={(e) => handleFieldChange("firstName", e.target.value)}
                        placeholder="Enter first name"
                        className="input-ecom text-xs sm:text-sm disabled:opacity-60"
                      />
                      {fieldErrors.firstName && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{fieldErrors.firstName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="profile-lastName" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                        Last Name
                      </label>
                      <input
                        id="profile-lastName"
                        type="text"
                        disabled={isSaving}
                        value={formState.lastName}
                        onChange={(e) => handleFieldChange("lastName", e.target.value)}
                        placeholder="Enter last name"
                        className="input-ecom text-xs sm:text-sm disabled:opacity-60"
                      />
                      {fieldErrors.lastName && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{fieldErrors.lastName}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="profile-username" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Username
                    </label>
                    <input
                      id="profile-username"
                      type="text"
                      disabled={isSaving}
                      value={formState.username}
                      onChange={(e) => handleFieldChange("username", e.target.value)}
                      placeholder="Enter username"
                      className="input-ecom text-xs sm:text-sm disabled:opacity-60"
                    />
                    {fieldErrors.username && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{fieldErrors.username}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="profile-email" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                        Email Address
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        disabled={isSaving}
                        value={formState.email}
                        onChange={(e) => handleFieldChange("email", e.target.value)}
                        placeholder="name@example.com"
                        className="input-ecom text-xs sm:text-sm disabled:opacity-60"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{fieldErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="profile-phone" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                        Phone Number
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        disabled={isSaving}
                        value={formState.phone}
                        onChange={(e) => handleFieldChange("phone", e.target.value)}
                        placeholder="+1 555 010 9999"
                        className="input-ecom text-xs sm:text-sm disabled:opacity-60"
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{fieldErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="btn-primary-ecom text-xs sm:text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <FiSave className="w-4 h-4" />
                      <span>{isSaving ? "Saving Changes..." : "Save Changes"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Saved Shipping Addresses */}
              <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 shadow-xs h-fit">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
                  <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <FiMapPin className="w-4 h-4 text-[var(--text-secondary)]" />
                    <span>Saved Addresses ({addresses.length})</span>
                  </h2>
                  <Link
                    href="/checkout"
                    className="text-xs text-[var(--text-primary)] font-bold hover:underline flex items-center gap-1"
                  >
                    <span>Manage</span>
                    <FiArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                {addresses.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)] mt-4">
                    No shipping addresses saved yet. Addresses added during checkout will appear here.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {addresses.slice(0, 3).map((addr, idx) => (
                      <div
                        key={addr.addressId || idx}
                        className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs"
                      >
                        <p className="font-bold text-[var(--text-primary)]">{addr.toName || addr.name}</p>
                        <p className="text-[var(--text-secondary)] mt-0.5 line-clamp-1">
                          {addr.address1} {addr.address2 ? `, ${addr.address2}` : ""}, {addr.city}
                        </p>
                        <p className="text-[var(--text-secondary)] text-[11px] mt-0.5">
                          {addr.state} {addr.postalCode} • {addr.country}
                        </p>
                      </div>
                    ))}
                    {addresses.length > 3 && (
                      <p className="text-[11px] text-[var(--text-secondary)] text-right font-medium">
                        + {addresses.length - 3} more address{addresses.length - 3 > 1 ? "es" : ""}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;
