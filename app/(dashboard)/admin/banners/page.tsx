"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-hot-toast";
import {
  FiImage,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiEdit3,
  FiTrash2,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiExternalLink,
  FiEye,
  FiUploadCloud,
  FiArrowRight,
  FiTag,
  FiLayers,
} from "react-icons/fi";
import DashboardSidebar from "@/components/DashboardSidebar";
import apiClient, {
  isSellerAuthenticated,
  getSellerToken,
  handleSellerUnauthorized,
} from "@/lib/api";
import {
  getStoreBanners,
  createStoreBanner,
  updateStoreBanner,
  deleteStoreBanner,
  resolveCurrentSellerSlug,
  StoreBanner,
  CreateBannerInput,
  UpdateBannerInput,
} from "@/lib/bannerApi";

interface BannerFormData {
  id?: string;
  bannerId?: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  buttonText: string;
  sequence: number;
  active: boolean;
  tag: string;
}

const emptyFormState: BannerFormData = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  buttonText: "Shop Now",
  sequence: 1,
  active: true,
  tag: "",
};

export default function AdminBannersPage() {
  const [storeSlug, setStoreSlug] = useState<string>("");
  const [banners, setBanners] = useState<StoreBanner[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingBanner, setEditingBanner] = useState<StoreBanner | null>(null);
  const [formData, setFormData] = useState<BannerFormData>(emptyFormState);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete confirmation modal states
  const [deletingBanner, setDeletingBanner] = useState<StoreBanner | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // 1. Resolve active seller storeSlug and fetch banners
  const fetchBanners = useCallback(async (slugOverride?: string) => {
    setIsLoading(true);
    try {
      const activeSlug = slugOverride || storeSlug || (await resolveCurrentSellerSlug());
      if (!activeSlug) {
        setStoreSlug("");
        setBanners([]);
        setIsLoading(false);
        return;
      }

      setStoreSlug(activeSlug);
      const list = await getStoreBanners(activeSlug);
      setBanners(list || []);
    } catch (err: any) {
      console.error("Failed to load banners:", err);
      toast.error(err?.message || "Could not load store banners");
      setBanners([]);
    } finally {
      setIsLoading(false);
    }
  }, [storeSlug]);

  useEffect(() => {
    if (!isSellerAuthenticated()) {
      handleSellerUnauthorized("/admin/banners");
      return;
    }
    fetchBanners();
  }, [fetchBanners]);

  // Handle open create modal
  const handleOpenCreateModal = () => {
    setEditingBanner(null);
    setFormData({
      ...emptyFormState,
      sequence: (banners.length || 0) + 1,
      linkUrl: storeSlug ? `/${storeSlug}` : "",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  // Handle open edit modal
  const handleOpenEditModal = (banner: StoreBanner) => {
    setEditingBanner(banner);
    setFormData({
      id: banner.id,
      bannerId: banner.bannerId,
      title: banner.title || banner.name || "",
      subtitle: banner.subtitle || banner.description || "",
      imageUrl: banner.imageUrl || "",
      linkUrl: banner.linkUrl || banner.href || "",
      buttonText: banner.buttonText || "Shop Now",
      sequence: banner.sequence ?? banner.sortOrder ?? 1,
      active: banner.active !== undefined ? banner.active : banner.isActive !== undefined ? banner.isActive : true,
      tag: banner.tag || "",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  // Handle image upload from computer (with fallback to client-side data URL)
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (PNG, JPG, WEBP, GIF)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size exceeds 5MB limit");
      return;
    }

    setIsUploadingImage(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;

      // Try uploading to backend /main-image if available
      try {
        const uploadData = new FormData();
        uploadData.append("uploadedFile", file);
        uploadData.append("file", file);

        const res = await apiClient.post("/main-image", uploadData, {
          headers: {},
          authType: "seller",
        });

        if (res.ok) {
          const data = await res.json().catch(() => null);
          const serverUrl = data?.imageUrl || data?.url || data?.path;
          if (serverUrl) {
            setFormData((prev) => ({ ...prev, imageUrl: serverUrl }));
            toast.success("Image uploaded to server successfully!");
            setIsUploadingImage(false);
            return;
          }
        }
      } catch {
        // Backend has no file storage endpoint; fall through to dataUrl
      }

      // When backend does not provide a file upload endpoint, use the image data URL
      setFormData((prev) => ({ ...prev, imageUrl: dataUrl }));
      toast.success("Image loaded from device successfully!");
      setIsUploadingImage(false);
    };

    reader.onerror = () => {
      toast.error("Could not read image file. You can paste an image URL directly.");
      setIsUploadingImage(false);
    };

    reader.readAsDataURL(file);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Handle Save (Create or Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = formData.title.trim();
    const trimmedImageUrl = formData.imageUrl.trim();

    if (!trimmedTitle) {
      setFormError("Banner Title / Heading is required.");
      return;
    }

    if (!trimmedImageUrl) {
      setFormError("Banner Image URL or upload is required.");
      return;
    }

    if (!storeSlug) {
      setFormError("Could not determine your store slug. Please re-authenticate.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      if (editingBanner) {
        // Update existing banner
        const bannerId = editingBanner.bannerId || editingBanner.id;
        const updateInput: UpdateBannerInput = {
          title: trimmedTitle,
          subtitle: formData.subtitle.trim(),
          imageUrl: trimmedImageUrl,
          linkUrl: formData.linkUrl.trim(),
          buttonText: formData.buttonText.trim() || "Shop Now",
          sequence: Number(formData.sequence || 1),
          active: Boolean(formData.active),
          tag: formData.tag.trim(),
        };

        await updateStoreBanner(storeSlug, bannerId, updateInput);
        toast.success("Banner updated successfully!");
      } else {
        // Create new banner
        const createInput: CreateBannerInput = {
          title: trimmedTitle,
          subtitle: formData.subtitle.trim(),
          imageUrl: trimmedImageUrl,
          linkUrl: formData.linkUrl.trim() || `/${storeSlug}`,
          buttonText: formData.buttonText.trim() || "Shop Now",
          sequence: Number(formData.sequence || 1),
          active: Boolean(formData.active),
          tag: formData.tag.trim(),
        };

        await createStoreBanner(storeSlug, createInput);
        toast.success("Banner created successfully!");
      }

      setIsModalOpen(false);
      await fetchBanners(storeSlug);
    } catch (err: any) {
      console.error("Save banner error:", err);
      const msg = err?.message || "Failed to save banner. Please check details.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Banner
  const handleConfirmDelete = async () => {
    if (!deletingBanner || isDeleting) return;
    if (!storeSlug) {
      toast.error("Store context missing");
      return;
    }

    const bannerId = deletingBanner.bannerId || deletingBanner.id;
    setIsDeleting(true);

    try {
      await deleteStoreBanner(storeSlug, bannerId);
      toast.success("Banner deleted successfully!");
      setDeletingBanner(null);
      await fetchBanners(storeSlug);
    } catch (err: any) {
      console.error("Delete banner error:", err);
      toast.error(err?.message || "Failed to delete banner");
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter banners by search query
  const filteredBanners = banners.filter((b) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (b.title && b.title.toLowerCase().includes(q)) ||
      (b.subtitle && b.subtitle.toLowerCase().includes(q)) ||
      (b.tag && b.tag.toLowerCase().includes(q)) ||
      (b.buttonText && b.buttonText.toLowerCase().includes(q))
    );
  });

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Store Banners
              </h1>
              {storeSlug && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E5E8EF] text-[#111B3C]">
                  /{storeSlug}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Manage promotional banners, carousel slides, and featured announcements for your storefront.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fetchBanners()}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
              title="Refresh banners"
            >
              <FiRefreshCw className={`text-xs ${isLoading ? "animate-spin text-[#FF6B35]" : ""}`} />
              <span>Refresh</span>
            </button>

            {storeSlug && (
              <Link
                href={`/${storeSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-[#F6F8FC] border border-[#E5E8EF] text-[#111B3C] text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
                title="View storefront live"
              >
                <FiExternalLink className="text-xs text-[#FF6B35]" />
                <span>View Storefront</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FF6B35]/20 cursor-pointer"
            >
              <FiPlus className="text-sm" />
              <span>Add Banner</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737B8C] text-sm" />
            <input
              type="text"
              placeholder="Search banners by title, subtitle, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all shadow-2xs"
            />
          </div>

          <div className="text-xs text-[#737B8C] flex items-center gap-2">
            <span>
              Total: <strong className="text-[#111B3C]">{banners.length}</strong> {banners.length === 1 ? "banner" : "banners"}
            </span>
          </div>
        </div>

        {/* Loading State Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={`skeleton-${n}`}
                className="bg-white rounded-2xl border border-[#E5E8EF] overflow-hidden p-4 animate-pulse shadow-xs"
              >
                <div className="w-full h-44 bg-[#F6F8FC] rounded-xl mb-4" />
                <div className="h-4 bg-[#E5E8EF] rounded-md w-3/4 mb-2" />
                <div className="h-3 bg-[#F6F8FC] rounded-md w-1/2 mb-4" />
                <div className="flex justify-between items-center pt-2 border-t border-[#F6F8FC]">
                  <div className="h-6 w-16 bg-[#F6F8FC] rounded-full" />
                  <div className="h-8 w-20 bg-[#F6F8FC] rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && banners.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-12 text-center shadow-xs max-w-2xl mx-auto my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-2xl text-[#FF6B35] mx-auto mb-4">
              <FiImage />
            </div>
            <h3 className="text-base font-extrabold text-[#111B3C]">
              No Banners Created Yet
            </h3>
            <p className="text-xs text-[#737B8C] mt-1.5 max-w-md mx-auto leading-relaxed">
              Create your first promotional carousel banner to showcase hero campaigns, seasonal collections, or exclusive offers on your storefront.
            </p>
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF6B35] text-white text-xs font-bold rounded-xl hover:bg-[#e85a26] transition-colors shadow-md shadow-[#FF6B35]/20 cursor-pointer"
            >
              <FiPlus className="text-sm" />
              <span>Add First Banner</span>
            </button>
          </div>
        )}

        {/* Banners Grid Listing */}
        {!isLoading && banners.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBanners.map((banner, idx) => {
              const bannerId = banner.bannerId || banner.id;
              const isActive = banner.active !== undefined ? banner.active : banner.isActive !== undefined ? banner.isActive : true;

              return (
                <div
                  key={bannerId || `banner-${idx}`}
                  className="bg-white rounded-2xl border border-[#E5E8EF] overflow-hidden shadow-2xs hover:shadow-xs transition-shadow flex flex-col group"
                >
                  {/* Banner Image Preview */}
                  <div className="relative w-full h-44 bg-[#111B3C] overflow-hidden flex-shrink-0">
                    {banner.imageUrl ? (
                      <Image
                        src={banner.imageUrl}
                        alt={banner.title || "Store Banner"}
                        fill
                        unoptimized
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#737B8C] bg-[#F6F8FC]">
                        <FiImage className="text-3xl mb-1 text-[#FF6B35]" />
                        <span className="text-[11px]">No image provided</span>
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* Badge Pill Top-Left */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                      {banner.tag && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 backdrop-blur-sm text-[#111B3C] border border-white/40 shadow-xs uppercase tracking-wider">
                          {banner.tag}
                        </span>
                      )}
                    </div>

                    {/* Sequence Badge Top-Right */}
                    <div className="absolute top-3 right-3 z-10">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/70 backdrop-blur-sm text-white border border-white/20 shadow-xs">
                        #{banner.sequence ?? idx + 1}
                      </span>
                    </div>

                    {/* Active Status Badge Bottom-Left */}
                    <div className="absolute bottom-3 left-3 z-10">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-emerald-500/90 text-white"
                            : "bg-[#737B8C]/90 text-white"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-white animate-pulse" : "bg-white/60"}`} />
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  {/* Banner Content Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#111B3C] line-clamp-1 mb-1 font-display">
                        {banner.title || "Untitled Banner"}
                      </h3>
                      {banner.subtitle && (
                        <p className="text-xs text-[#737B8C] line-clamp-2 leading-relaxed mb-3">
                          {banner.subtitle}
                        </p>
                      )}

                      {/* CTA & Link Info */}
                      <div className="space-y-1 mb-4 text-[11px] text-[#737B8C] border-t border-[#F6F8FC] pt-2">
                        {banner.buttonText && (
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-[#111B3C]">Button:</span>
                            <span>{banner.buttonText}</span>
                          </div>
                        )}
                        {banner.linkUrl && (
                          <div className="flex items-center gap-1 truncate" title={banner.linkUrl}>
                            <span className="font-semibold text-[#111B3C]">Target:</span>
                            <span className="truncate">{banner.linkUrl}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E8EF]">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(banner)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all cursor-pointer shadow-2xs"
                        title="Edit Banner"
                      >
                        <FiEdit3 className="text-xs" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingBanner(banner)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-rose-600 hover:text-white border border-[#E5E8EF] hover:border-rose-600 text-rose-600 rounded-lg transition-all cursor-pointer shadow-2xs"
                        title="Delete Banner"
                      >
                        <FiTrash2 className="text-xs" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── CREATE / EDIT BANNER MODAL ── */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
            <div className="bg-white rounded-2xl border border-[#E5E8EF] w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-[#E5E8EF] flex items-center justify-between sticky top-0 bg-white z-10">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#111B3C] text-[#FF6B35] flex items-center justify-center text-sm">
                    <FiImage />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-[#111B3C]">
                      {editingBanner ? "Edit Store Banner" : "Add New Store Banner"}
                    </h2>
                    <p className="text-[11px] text-[#737B8C]">
                      Target Store: <strong className="text-[#111B3C]">/{storeSlug}</strong>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[#F6F8FC] text-[#737B8C] hover:text-[#111B3C] flex items-center justify-center text-lg transition-colors cursor-pointer"
                >
                  <FiX />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <FiAlertCircle className="text-sm flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Banner Title */}
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1">
                    Banner Title / Headline <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Summer Fashion Festival 2026"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all"
                  />
                </div>

                {/* Subtitle / Description */}
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1">
                    Subtitle / Description
                  </label>
                  <textarea
                    rows={2}
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    placeholder="e.g., Explore handcrafted luxury outfits with official merchant warranty."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all resize-none"
                  />
                </div>

                {/* Image URL & File Upload */}
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1">
                    Banner Image <span className="text-rose-600">*</span>
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      required
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://... or upload below"
                      className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#F6F8FC] hover:bg-[#E5E8EF] border border-[#E5E8EF] text-[#111B3C] text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                      title="Upload image from computer"
                    >
                      <FiUploadCloud className={`text-sm ${isUploadingImage ? "animate-spin text-[#FF6B35]" : ""}`} />
                      <span>{isUploadingImage ? "Uploading..." : "Upload File"}</span>
                    </button>
                  </div>

                  {/* Live Image Thumbnail Preview */}
                  {formData.imageUrl && (
                    <div className="relative w-full h-32 rounded-xl bg-[#111B3C] overflow-hidden border border-[#E5E8EF] mt-2">
                      <Image
                        src={formData.imageUrl}
                        alt="Preview"
                        fill
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-semibold backdrop-blur-xs">
                        Image Preview
                      </div>
                    </div>
                  )}
                </div>

                {/* Two-Column Grid: Tag & Button Text */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1">
                      Promotional Tag / Badge
                    </label>
                    <input
                      type="text"
                      value={formData.tag}
                      onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                      placeholder="e.g., Limited Offer / Trending"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={formData.buttonText}
                      onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
                      placeholder="e.g., Shop Now"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all"
                    />
                  </div>
                </div>

                {/* Two-Column Grid: Target Link & Sequence */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1">
                      Target Link / URL
                    </label>
                    <input
                      type="text"
                      value={formData.linkUrl}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                      placeholder={`/${storeSlug} or /shop`}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1">
                      Sort Sequence / Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={formData.sequence}
                      onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value, 10) || 1 })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/10 transition-all"
                    />
                  </div>
                </div>

                {/* Active Toggle Checkbox */}
                <div className="pt-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      className="w-4 h-4 rounded border-[#E5E8EF] text-[#FF6B35] focus:ring-0 cursor-pointer accent-[#FF6B35]"
                    />
                    <span className="text-xs font-bold text-[#111B3C]">
                      Enable this banner on the live storefront
                    </span>
                  </label>
                  <p className="text-[11px] text-[#737B8C] ml-6">
                    Inactive banners will not be shown to customers on the storefront.
                  </p>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5E8EF]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-xs font-semibold rounded-xl border border-[#E5E8EF] text-[#111B3C] hover:bg-[#F6F8FC] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FF6B35]/20 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isSubmitting && <FiRefreshCw className="animate-spin text-xs" />}
                    <span>{editingBanner ? "Save Changes" : "Create Banner"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── DELETE CONFIRMATION MODAL ── */}
        {deletingBanner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
            <div className="bg-white rounded-2xl border border-[#E5E8EF] w-full max-w-md p-6 shadow-2xl">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl mx-auto mb-4 border border-rose-100">
                <FiTrash2 />
              </div>
              <h3 className="text-base font-extrabold text-[#111B3C] text-center">
                Delete Banner
              </h3>
              <p className="text-xs text-[#737B8C] text-center mt-1.5 leading-relaxed">
                Are you sure you want to permanently delete this banner from your storefront?
              </p>

              <div className="p-3 my-4 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] text-left">
                <p className="text-xs font-bold text-[#111B3C] truncate">
                  {deletingBanner.title || "Untitled Banner"}
                </p>
                {deletingBanner.subtitle && (
                  <p className="text-[11px] text-[#737B8C] line-clamp-1 mt-0.5">
                    {deletingBanner.subtitle}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingBanner(null)}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2.5 text-xs font-semibold rounded-xl border border-[#E5E8EF] text-[#111B3C] hover:bg-[#F6F8FC] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-subtle disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isDeleting && <FiRefreshCw className="animate-spin text-xs" />}
                  <span>{isDeleting ? "Deleting..." : "Confirm Delete"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
