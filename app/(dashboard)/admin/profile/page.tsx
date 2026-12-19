"use client";

import React, { useEffect, useState, useCallback } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Link from "next/link";
import toast from "react-hot-toast";
import apiClient, {
  isSellerAuthenticated,
  getSellerToken,
  getSellerSlug,
  setSellerSlug,
  getSellerStoreName,
  setSellerStoreName,
  getSellerUserLoginId,
  getSellerUser,
  handleSellerUnauthorized,
} from "@/lib/api";
import { FaStore } from "react-icons/fa6";
import {
  FiGlobe,
  FiUser,
  FiMail,
  FiShield,
  FiHash,
  FiSave,
  FiRotateCcw,
  FiExternalLink,
  FiCopy,
  FiCheck,
  FiAlertCircle,
  FiPackage,
  FiArrowRight,
  FiMessageCircle,
} from "react-icons/fi";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";
import GstinCard from "@/components/GstinCard";

interface SellerApiData {
  name: string;
  email: string;
  storeName: string;
  slug: string;
  userLoginId: string;
  partyId: string;
  productCount: number;
  whatsappNumber: string;
  whatsappMessage: string;
  gstin: string;
}

export default function SellerProfilePage() {
  const [initialData, setInitialData] = useState<SellerApiData | null>(null);
  const [storeName, setStoreName] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return getSellerStoreName() || "";
    }
    return "";
  });
  const [storeSlug, setStoreSlug] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return getSellerSlug() || "";
    }
    return "";
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [whatsappNumber, setWhatsappNumber] = useState<string>("");
  const [whatsappMessage, setWhatsappMessage] = useState<string>("");
  const [gstinInput, setGstinInput] = useState("");

  // Normalizes a string to a valid URL slug: lowercase, hyphen-separated, url-safe
  const normalizeSlug = (val: string): string => {
    return val
      .toLowerCase()
      .trim()
      .replace(/[\s_]+/g, "-") // spaces and underscores to hyphens
      .replace(/[^a-z0-9-]/g, "") // remove unsupported special characters
      .replace(/-+/g, "-") // collapse multiple hyphens
      .replace(/^-+|-+$/g, ""); // trim leading/trailing hyphens
  };

  // Determine the dynamic seller slug for the current logged-in seller
  const resolveSellerSlug = useCallback(async (): Promise<string> => {
    // 1. Primary source of truth: Saved slug in seller session
    const cachedSlug = getSellerSlug();
    if (cachedSlug && cachedSlug !== "undefined" && cachedSlug !== "null") {
      return cachedSlug;
    }

    const loginId = getSellerUserLoginId();
    const sellerUser = getSellerUser();
    const email = sellerUser?.email || (loginId.includes("@") ? loginId : "");
    const username = sellerUser?.username || "";

    // 2. Authoritative lookup: Query /sellers list to locate the seller by loginId, email, or username
    try {
      const res = await apiClient.get("/sellers", { authType: "seller" });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        const sellers: any[] = json?.data?.sellers || json?.sellers || [];
        const matched = sellers.find((s: any) => {
          if (!s) return false;
          const matchLoginId = loginId && (s.userLoginId === loginId || s.email === loginId);
          const matchEmail = email && (s.email === email || s.userLoginId === email);
          const matchUsername = username && (s.userLoginId === username || s.slug === username);
          return matchLoginId || matchEmail || matchUsername;
        });

        if (matched?.slug) {
          setSellerSlug(matched.slug);
          if (matched.storeName) {
            setSellerStoreName(matched.storeName);
          }
          return matched.slug;
        }
      }
    } catch (err) {
      console.warn("Could not query /sellers list for slug resolution:", err);
    }

    // 3. Fallback to user object slug or loginId
    if (sellerUser?.slug) return sellerUser.slug;
    if (loginId) return loginId;

    return "";
  }, []);

  // Fetch full seller details from GET /sellers/{slug}
  const fetchSellerDetails = useCallback(
    async (slugToFetch?: string) => {
      if (!isSellerAuthenticated()) {
        toast.error("Please sign in to view seller settings");
        handleSellerUnauthorized("/admin/profile");
        return;
      }

      setIsLoading(true);
      setFetchError(null);

      try {
        let activeSlug = slugToFetch || (await resolveSellerSlug());
        console.log(`📡 Fetching seller details via GET /sellers/${activeSlug}...`);

        let res = await apiClient.get(`/sellers/${encodeURIComponent(activeSlug)}`, {
          authType: "seller",
          redirectOn401: false,
        });

        // If the slug returned 404 or 422, try fallback with full email or loginId
        if (!res.ok && (res.status === 404 || res.status === 422)) {
          const loginId = getSellerUserLoginId();
          const sellerUser = getSellerUser();
          const fallbackId = sellerUser?.email || (loginId.includes("@") ? loginId : "");
          if (fallbackId && fallbackId !== activeSlug) {
            console.log(`Retrying fetch with seller identifier: ${fallbackId}...`);
            const retryRes = await apiClient.get(`/sellers/${encodeURIComponent(fallbackId)}`, {
              authType: "seller",
              redirectOn401: false,
            });
            if (retryRes.ok) {
              res = retryRes;
              activeSlug = fallbackId;
            }
          }
        }

        if (res.status === 401) {
          toast.error("Seller session expired. Please sign in again.");
          handleSellerUnauthorized("/admin/profile");
          return;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          const errMsg =
            errData?.errorDescription ||
            errData?.errorMessage ||
            errData?.error ||
            errData?.message ||
            errData?.statusDescription ||
            `Failed to load seller information (${res.status})`;

          console.error("Error loading seller details:", errMsg);
          setFetchError(errMsg);
          setIsLoading(false);
          return;
        }

        const json = await res.json();
        const data = json?.data || json;
        const seller = data?.seller || {};

        // Map API response according to backend contract
        const mapped: SellerApiData = {
          name: seller.name || data.name || "Seller",
          email: seller.email || data.email || "",
          storeName: seller.storeName || "",
          slug: seller.slug || data.slug || activeSlug,
          userLoginId: seller.userLoginId || data.userLoginId || getSellerUserLoginId() || "",
          partyId: seller.partyId || data.partyId || "",
          whatsappNumber: String(seller.whatsappNumber ?? data.whatsappNumber ?? ""),
          whatsappMessage: String(seller.whatsappMessage ?? data.whatsappMessage ?? ""),
          gstin: String(seller.gstin ?? data.gstin ?? ""),
          productCount:
            typeof data.productCount === "number"
              ? data.productCount
              : typeof seller.productCount === "number"
              ? seller.productCount
              : 0,
        };

        setInitialData(mapped);
        setStoreName(mapped.storeName);
        setStoreSlug(mapped.slug);
        setWhatsappNumber(mapped.whatsappNumber);
        setWhatsappMessage(mapped.whatsappMessage);
        setGstinInput(mapped.gstin);

        // Keep session slug in sync with authoritative API data
        if (mapped.slug) {
          setSellerSlug(mapped.slug);
        }
      } catch (err: any) {
        console.error("Error loading seller details:", err);
        const msg = err?.message || "Could not load seller details";
        setFetchError(msg);
        toast.error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [resolveSellerSlug]
  );

  useEffect(() => {
    fetchSellerDetails();
  }, [fetchSellerDetails]);

  // Handle Save Changes
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isLoading) return;

    // 1. Validate Store Name
    const cleanStoreName = storeName.trim();
    if (!cleanStoreName) {
      toast.error("Store name is required.");
      return;
    }
    if (cleanStoreName.length < 2) {
      toast.error("Store name must be at least 2 characters.");
      return;
    }
    if (cleanStoreName.length > 100) {
      toast.error("Store name cannot exceed 100 characters.");
      return;
    }

    // 2. Validate Store Slug
    const cleanSlug = normalizeSlug(storeSlug);
    if (!cleanSlug) {
      toast.error("Store slug is required.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      toast.error("Store slug must be lowercase and contain only letters, numbers, and hyphens.");
      return;
    }

    // 3. Validate WhatsApp enquiry number (optional; blank turns the chat bubble off)
    const cleanWhatsapp = whatsappNumber.trim() ? normalizeWhatsappNumber(whatsappNumber) : "";
    if (cleanWhatsapp === null) {
      toast.error("Enter a valid WhatsApp number with country code, e.g. 919876543210.");
      return;
    }
    const cleanWhatsappMessage = whatsappMessage.trim().slice(0, 300);

    const gstin = gstinInput.trim().toUpperCase();
    if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]{3}$/.test(gstin)) {
      toast.error("GSTIN should be 15 characters, e.g. 08ABCDE1234F1Z5.");
      return;
    }
    // Sent only when changed, so other profile edits are never affected
    const gstinChanged = !!initialData && gstin !== initialData.gstin;

    const currentSlug = initialData?.slug || cleanSlug;
    const partyId = initialData?.partyId;

    const payload = {
      storeName: cleanStoreName,
      slug: cleanSlug,
      whatsappNumber: cleanWhatsapp,
      whatsappMessage: cleanWhatsappMessage,
      ...(gstinChanged ? { gstin } : {}),
    };

    setIsSaving(true);

    try {
      console.log(`💾 Updating seller details via POST /sellers/profile...`, payload);

      const updateRes = await apiClient.post(
        "/sellers/profile",
        payload,
        {
          authType: "seller",
          redirectOn401: false,
        }
      );

      const updateData = await updateRes.json().catch(() => null);

      if (
        updateRes.ok ||
        updateData?.statusCode === 200 ||
        updateData?.statusCode === 0
      ) {
        const returnedSlug =
          updateData?.data?.slug ||
          updateData?.data?.seller?.slug ||
          updateData?.slug ||
          cleanSlug;

        const returnedStoreName =
          updateData?.data?.storeName ||
          updateData?.data?.seller?.storeName ||
          updateData?.storeName ||
          cleanStoreName;

        // Update seller session state with fresh slug and store name
        setSellerSlug(returnedSlug);
        setSellerStoreName(returnedStoreName);
        setStoreName(returnedStoreName);
        setStoreSlug(returnedSlug);

        toast.success(
          updateData?.successMessage || "Store settings updated successfully! 🎉"
        );

        // Refresh seller data from the API
        await fetchSellerDetails(returnedSlug);

        if (gstinChanged) {
          try {
            const check = await fetch(`/rest/sellers/${encodeURIComponent(returnedSlug)}`).then((r) => r.json());
            const kept = check?.data?.seller?.gstin ?? check?.data?.gstin;
            if (String(kept ?? "") !== gstin) {
              toast.error("The server does not save the GSTIN yet, so invoices will not show it.", {
                duration: 8000,
              });
            }
          } catch {
            // Best effort only
          }
        }

        // The chat button reads the number back from the store, so confirm the backend kept it
        if (cleanWhatsapp) {
          try {
            const check = await fetch(`/rest/sellers/${encodeURIComponent(returnedSlug)}`).then((r) => r.json());
            const stored = check?.data?.seller?.whatsappNumber ?? check?.data?.whatsappNumber;
            if (normalizeWhatsappNumber(stored) !== cleanWhatsapp) {
              toast.error("Saved, but the server did not keep the WhatsApp number yet, so the chat button will not show.", {
                duration: 8000,
              });
            }
          } catch {
            // Best effort only
          }
        }
      } else {
        // Handle specific errors
        if (
          updateRes.status === 409 ||
          updateData?.errorMessage?.toLowerCase().includes("conflict") ||
          updateData?.errorMessage?.toLowerCase().includes("already in use")
        ) {
          toast.error("This store slug is already in use. Please choose another slug.");
        } else if (updateRes.status === 401) {
          toast.error("Your seller session has expired. Please sign in again.");
          handleSellerUnauthorized("/admin/profile");
        } else {
          const msg =
            updateData?.errorMessage ||
            updateData?.error ||
            updateData?.message ||
            updateData?.statusDescription ||
            `Failed to update store settings (${updateRes.status}).`;
          toast.error(msg);
        }
      }
    } catch (err: any) {
      console.error("Seller update error:", err);
      toast.error(err?.message || "Could not save your changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (initialData) {
      setStoreName(initialData.storeName);
      setStoreSlug(initialData.slug);
      setWhatsappNumber(initialData.whatsappNumber);
      setWhatsappMessage(initialData.whatsappMessage);
      setGstinInput(initialData.gstin);
      toast.success("Form reset to saved values");
    }
  };

  const handleCopyStorefrontUrl = () => {
    const slug = normalizeSlug(storeSlug) || initialData?.slug || getSellerSlug() || "store";
    const fullUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(true);
      toast.success("Storefront URL copied to clipboard!");
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleGenerateSlugFromName = () => {
    if (!storeName.trim()) {
      toast.error("Please enter a Store Name first");
      return;
    }
    const generated = normalizeSlug(storeName);
    setStoreSlug(generated);
    toast.success(`Generated slug: ${generated}`);
  };

  const hasUnsavedChanges =
    initialData &&
    (storeName !== initialData.storeName ||
      storeSlug !== initialData.slug ||
      whatsappNumber !== initialData.whatsappNumber ||
      whatsappMessage !== initialData.whatsappMessage ||
      gstinInput !== initialData.gstin);

  const activeSlug = initialData?.slug || storeSlug || getSellerSlug();

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />

      <main className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#111B3C] text-[#FF6B35] mb-2 shadow-2xs">
              <FiShield className="text-xs" />
              <span>Merchant Account</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#111B3C] tracking-tight font-display">
              Seller Profile &amp; Settings
            </h1>
            <p className="text-xs text-[#737B8C] mt-1">
              Manage your merchant profile, storefront branding, and public store slug
            </p>
          </div>

          {/* Storefront Link Badge */}
          {activeSlug && (
            <div className="flex items-center gap-2 bg-white border border-[#E5E8EF] rounded-xl p-2 shadow-2xs">
              <div className="text-[11px] text-[#737B8C] pl-2 font-medium">
                Storefront:{" "}
                <span className="font-mono font-bold text-[#111B3C]">
                  /{activeSlug}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyStorefrontUrl}
                title="Copy Storefront URL"
                className="p-1.5 rounded-lg text-[#737B8C] hover:text-[#111B3C] hover:bg-[#F6F8FC] transition-colors cursor-pointer"
              >
                {copiedUrl ? <FiCheck className="text-emerald-600 text-xs" /> : <FiCopy className="text-xs" />}
              </button>
              <Link
                href={`/${activeSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                title="View Public Storefront"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#FF6B35] hover:bg-[#E85A26] text-white rounded-lg transition-colors shadow-2xs cursor-pointer active:scale-95"
              >
                <span>Visit Store</span>
                <FiExternalLink className="text-xs text-[#FF6B35]" />
              </Link>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[360px]">
            <div className="w-10 h-10 border-3 border-[#E5E8EF] border-t-[#111B3C] rounded-full animate-spin mb-4" />
            <h3 className="text-sm font-bold text-[#111B3C]">Loading seller information...</h3>
            <p className="text-xs text-[#737B8C] mt-1">
              Connecting to seller profile service and fetching account details
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && fetchError && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 sm:p-8 text-red-800 shadow-xs mb-8">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="text-xl text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-red-900">Failed to load seller profile</h3>
                <p className="text-xs text-red-700 mt-1">{fetchError}</p>
                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fetchSellerDetails()}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors shadow-2xs"
                  >
                    Retry Loading
                  </button>
                  <Link
                    href="/admin"
                    className="px-4 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-900 text-xs font-bold rounded-xl transition-colors"
                  >
                    Return to Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Form */}
        {!isLoading && initialData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: The Settings Form */}
            <div className="lg:col-span-2 space-y-6">
              <form onSubmit={handleSaveChanges} className="space-y-6">
                {/* Store Branding Card (Editable Fields) */}
                <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E8EF]">
                    <div>
                      <h2 className="text-base font-bold text-[#111B3C] flex items-center gap-2">
                        <FaStore className="text-sm text-[#111B3C]" />
                        <span>Storefront Details</span>
                      </h2>
                      <p className="text-xs text-[#737B8C] mt-0.5">
                        These details define your public brand and store catalog URL
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Editable
                    </span>
                  </div>

                  <div className="space-y-5">
                    {/* Store Name */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="seller-store-name"
                          className="text-xs font-bold text-[#111B3C]"
                        >
                          Store Name *
                        </label>
                        <span className="text-[11px] text-[#737B8C]">
                          Displayed on customer storefront
                        </span>
                      </div>
                      <div className="relative">
                        <FaStore className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737B8C] text-sm pointer-events-none" />
                        <input
                          id="seller-store-name"
                          type="text"
                          required
                          disabled={isSaving}
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          placeholder="e.g. Acme Fashion Store"
                          className="w-full pl-10 pr-4 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs disabled:opacity-50"
                        />
                      </div>
                    </div>

                    {/* Store Slug */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="seller-store-slug"
                          className="text-xs font-bold text-[#111B3C]"
                        >
                          Store Slug *
                        </label>
                        <button
                          type="button"
                          onClick={handleGenerateSlugFromName}
                          disabled={isSaving || !storeName.trim()}
                          className="text-[11px] font-bold text-[#111B3C] hover:underline disabled:opacity-40 disabled:no-underline"
                        >
                          Generate from Store Name &rarr;
                        </button>
                      </div>
                      <div className="relative">
                        <FiGlobe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737B8C] text-sm pointer-events-none" />
                        <input
                          id="seller-store-slug"
                          type="text"
                          required
                          disabled={isSaving}
                          value={storeSlug}
                          onChange={(e) => setStoreSlug(e.target.value.toLowerCase())}
                          placeholder="e.g. acme-fashion"
                          className="w-full pl-10 pr-4 h-10 text-sm font-mono rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs disabled:opacity-50"
                        />
                      </div>
                      <p className="text-[11px] text-[#737B8C] mt-1.5">
                        Must be lowercase letters, numbers, and hyphens (e.g.{" "}
                        <span className="font-mono text-[#111B3C]">your-store-slug</span>).
                      </p>

                      {/* Live Storefront URL Preview */}
                      <div className="mt-3 p-3.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#111B3C]">Store URL</span>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            Live Storefront
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-[#111B3C] break-all">
                          {typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}/
                          {normalizeSlug(storeSlug) || initialData?.slug || "your-slug"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* WhatsApp Enquiry Card */}
                <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E8EF]">
                    <div>
                      <h2 className="text-base font-bold text-[#111B3C] flex items-center gap-2">
                        <FiMessageCircle className="text-sm text-[#25D366]" />
                        <span>WhatsApp Enquiry</span>
                      </h2>
                      <p className="text-xs text-[#737B8C] mt-0.5">
                        Shows a WhatsApp chat button on every page of your store
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Editable
                    </span>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label htmlFor="seller-whatsapp-number" className="text-xs font-bold text-[#111B3C] mb-1.5 block">
                        WhatsApp Number
                      </label>
                      <input
                        id="seller-whatsapp-number"
                        type="tel"
                        inputMode="tel"
                        disabled={isSaving}
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="e.g. 919876543210"
                        className="w-full px-4 h-10 text-sm font-mono rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs disabled:opacity-50"
                      />
                      <p className="text-[11px] text-[#737B8C] mt-1.5">
                        Country code first, digits only (91 for India). Leave blank to hide the chat button.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="seller-whatsapp-message" className="text-xs font-bold text-[#111B3C]">
                          Opening Message
                        </label>
                        <span className="text-[11px] text-[#737B8C]">{whatsappMessage.length}/300</span>
                      </div>
                      <textarea
                        id="seller-whatsapp-message"
                        rows={3}
                        maxLength={300}
                        disabled={isSaving}
                        value={whatsappMessage}
                        onChange={(e) => setWhatsappMessage(e.target.value)}
                        placeholder="e.g. Hello, I would like to know more about your products."
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs disabled:opacity-50 resize-none"
                      />
                      <p className="text-[11px] text-[#737B8C] mt-1.5">
                        This text is filled in for the customer when they open the chat.
                      </p>
                    </div>

                    {normalizeWhatsappNumber(whatsappNumber) && (
                      <div className="p-3.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] space-y-1.5">
                        <span className="text-[11px] font-bold text-[#111B3C]">Chat link preview</span>
                        <a
                          href={buildWhatsappUrl(normalizeWhatsappNumber(whatsappNumber) as string, whatsappMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs font-mono text-[#111B3C] hover:text-[#FF6B35] break-all"
                        >
                          {buildWhatsappUrl(normalizeWhatsappNumber(whatsappNumber) as string, whatsappMessage)}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <GstinCard value={gstinInput} onChange={setGstinInput} disabled={isSaving} />

                {/* Seller Account Information Card (Read-Only Fields) */}
                <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E8EF]">
                    <div>
                      <h2 className="text-base font-bold text-[#111B3C] flex items-center gap-2">
                        <FiUser className="text-sm text-[#111B3C]" />
                        <span>Seller Information</span>
                      </h2>
                      <p className="text-xs text-[#737B8C] mt-0.5">
                        Core merchant credentials registered with the platform
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F5F5F5] text-[#737B8C] border border-[#E5E8EF]">
                      Read-Only
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Name */}
                    <div>
                      <label className="text-xs font-bold text-[#111B3C] mb-1.5 block">
                        Name
                      </label>
                      <div className="relative">
                        <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] text-sm pointer-events-none" />
                        <input
                          type="text"
                          readOnly
                          value={initialData.name}
                          className="w-full pl-10 pr-4 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F5F5F5] text-[#525252] cursor-not-allowed select-all"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="text-xs font-bold text-[#111B3C] mb-1.5 block">
                        Email
                      </label>
                      <div className="relative">
                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] text-sm pointer-events-none" />
                        <input
                          type="email"
                          readOnly
                          value={initialData.email}
                          className="w-full pl-10 pr-4 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F5F5F5] text-[#525252] cursor-not-allowed select-all"
                        />
                      </div>
                    </div>

                    {/* User Login ID */}
                    <div>
                      <label className="text-xs font-bold text-[#111B3C] mb-1.5 block">
                        User Login ID
                      </label>
                      <div className="relative">
                        <FiShield className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] text-sm pointer-events-none" />
                        <input
                          type="text"
                          readOnly
                          value={initialData.userLoginId}
                          className="w-full pl-10 pr-4 h-10 text-sm font-mono rounded-xl border border-[#E5E8EF] bg-[#F5F5F5] text-[#525252] cursor-not-allowed select-all"
                        />
                      </div>
                    </div>

                    {/* Party ID */}
                    <div>
                      <label className="text-xs font-bold text-[#111B3C] mb-1.5 block">
                        Party ID
                      </label>
                      <div className="relative">
                        <FiHash className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] text-sm pointer-events-none" />
                        <input
                          type="text"
                          readOnly
                          value={initialData.partyId}
                          className="w-full pl-10 pr-4 h-10 text-sm font-mono font-bold rounded-xl border border-[#E5E8EF] bg-[#F5F5F5] text-[#525252] cursor-not-allowed select-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Action Controls */}
                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isSaving || !hasUnsavedChanges}
                    className="inline-flex items-center gap-1.5 px-4 h-11 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-bold transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <FiRotateCcw className="text-xs" />
                    <span>Reset Changes</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl text-white text-xs font-bold transition-all shadow-subtle disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px] active:scale-95 cursor-pointer"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <FiSave className="text-sm" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Account Status & Quick Info */}
            <div className="space-y-6">
              {/* Profile Summary Card */}
              <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-xs">
                <div className="text-center pb-5 border-b border-[#E5E8EF]">
                  <div className="w-16 h-16 rounded-2xl bg-[#111B3C] text-white flex items-center justify-center text-xl font-black shadow-sm mx-auto mb-3 font-display">
                    {(storeName || initialData.name || "S").charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-base font-bold text-[#111B3C] truncate">
                    {storeName || initialData.name}
                  </h3>
                  <p className="text-xs text-[#737B8C] mt-0.5 truncate">
                    {initialData.email}
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    <span>Active Merchant</span>
                  </div>
                </div>

                <div className="py-4 space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#737B8C] flex items-center gap-1.5">
                      <FiPackage className="text-xs text-[#FF6B35]" />
                      <span>Product Count</span>
                    </span>
                    <span className="font-bold text-[#111B3C] px-2 py-0.5 rounded-md bg-[#F6F8FC] border border-[#E5E8EF]">
                      {initialData.productCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737B8C] flex items-center gap-1.5">
                      <FiGlobe className="text-xs text-[#111B3C]" />
                      <span>Store Slug</span>
                    </span>
                    <span className="font-mono text-xs text-[#111B3C] truncate max-w-[130px]">
                      {initialData.slug || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737B8C] flex items-center gap-1.5">
                      <FaStore className="text-xs text-[#FF6B35]" />
                      <span>Store URL</span>
                    </span>
                    <a
                      href={`/${initialData.slug || storeSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-[#111B3C] hover:text-[#FF6B35] truncate max-w-[130px] inline-flex items-center gap-1 font-semibold"
                    >
                      <span>/{initialData.slug || storeSlug}</span>
                      <FiExternalLink className="text-[10px]" />
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5E8EF] space-y-2">
                  <Link
                    href={`/${initialData.slug || storeSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FF6B35] hover:bg-[#E85A26] text-white text-xs font-bold rounded-xl transition-all shadow-2xs active:scale-98 cursor-pointer"
                  >
                    <FaStore className="text-xs text-[#FF6B35]" />
                    <span>Open Store</span>
                    <FiExternalLink className="text-xs" />
                  </Link>
                  <Link
                    href="/admin/products/new"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all active:scale-98 cursor-pointer"
                  >
                    <FiPackage className="text-xs text-[#FF6B35]" />
                    <span>Add New Product</span>
                  </Link>
                </div>
              </div>

              {/* Instructions / Best Practices Card */}
              <div className="bg-[#F6F8FC] rounded-2xl border border-[#E5E8EF] p-5 text-xs text-[#737B8C] space-y-2.5">
                <div className="font-bold text-[#111B3C] flex items-center gap-1.5">
                  <FiAlertCircle className="text-xs text-[#FF6B35]" />
                  <span>Slug Best Practices</span>
                </div>
                <p className="leading-relaxed">
                  Your store slug directly determines your storefront web address. Keep it concise, memorable, and representative of your brand.
                </p>
                <p className="text-[11px] text-[#737B8C]">
                  Changing your store slug will update links across the platform.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
