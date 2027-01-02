"use client";
import { formatPrice } from "@/lib/money";

import React, { useEffect, useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardSidebar } from "@/components";
import apiClient from "@/lib/api";
import itemsApi from "@/lib/itemsApi";
import { convertCategoryNameToURLFriendly as convertSlugToURLFriendly } from "@/utils/categoryFormating";
import { sanitizeFormData } from "@/lib/form-sanitize";
import toast from "react-hot-toast";
import VariantsEditor from "@/components/VariantsEditor";
import ImageGalleryEditor, { normalizeImages } from "@/components/ImageGalleryEditor";
import TaxFields, { EMPTY_TAX_FORM, TAX_NOT_SAVED, taxFormFromItem, taxPayload, taxWasKept } from "@/components/TaxFields";
import { EMPTY_VARIANT_DRAFT, draftFromItem, draftToPayload, type VariantDraft } from "@/lib/variantDraft";
import {
  FiArrowLeft,
  FiBox,
  FiImage,
  FiLayers,
  FiPackage,
  FiSave,
  FiTrash2,
  FiUploadCloud,
  FiInfo,
  FiExternalLink,
} from "react-icons/fi";
import { MdCurrencyRupee } from "react-icons/md";

interface DashboardProductDetailsProps {
  params: Promise<{ id: string }>;
}

const DashboardProductDetails = ({ params }: DashboardProductDetailsProps) => {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();

  const [product, setProduct] = useState<{
    id?: string;
    productId?: string;
    internalName?: string;
    currencyUomId?: string;
    productTypeId?: string;
    merchantId?: string;
    title: string;
    price: number | string;
    compareAtPrice?: number | string;
    manufacturer: string;
    inStock: number;
    mainImage: string;
    description: string;
    slug: string;
    categoryId: string;
    sku?: string;
  }>({
    productId: id,
    internalName: "",
    currencyUomId: "INR",
    productTypeId: "FINISHED_GOOD",
    title: "",
    price: "",
    compareAtPrice: "",
    manufacturer: "",
    inStock: 1,
    mainImage: "",
    description: "",
    slug: "",
    categoryId: "",
    sku: "",
  });

  const [units, setUnits] = useState("");
  const [taxInfo, setTaxInfo] = useState(EMPTY_TAX_FORM);
  const [variantDraft, setVariantDraft] = useState<VariantDraft>(EMPTY_VARIANT_DRAFT);
  // Variants are only sent when changed, so an ordinary edit never touches the saved set
  const [savedRows, setSavedRows] = useState(EMPTY_VARIANT_DRAFT.rows);
  const [variantsUnknown, setVariantsUnknown] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [merchants, setMerchants] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [isCustomSlug, setIsCustomSlug] = useState(false);
  const [activeTab, setActiveTab] = useState<"file" | "url">("file");

  // Load product data & categories
  useEffect(() => {
    const loadDetails = async () => {
      setIsLoading(true);
      try {
        const [itemRes, catRes, merRes] = await Promise.allSettled([
          itemsApi.getItemById(id),
          apiClient.get("/categories"),
          apiClient.get("/merchants"),
        ]);

        if (itemRes.status === "fulfilled" && itemRes.value) {
          const item = itemRes.value;
          if (item && (item.productId || item.item_id || item.name)) {
            setProduct({
              id: String(item.productId || item.item_id || id),
              productId: String(item.productId || item.item_id || id),
              internalName: item.internalName || item.name || "",
              currencyUomId: item.currencyUomId || "INR",
              productTypeId: item.productTypeId || "FINISHED_GOOD",
              title: item.name || item.internalName || "",
              price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
              compareAtPrice: item.originalPrice ?? "",
              manufacturer: item.brand || item.manufacturer || "",
              inStock: item.stock !== undefined && Number(item.stock) <= 0 ? 0 : 1,
              mainImage: item.imageUrl || item.mainImage || item.image || "",
              description: item.description || "",
              slug: String(item.productId || id),
              categoryId: String(item.categoryId || ""),
              merchantId: "",
              sku: item.sku || String(item.productId || id),
            });
            if (item.imageUrl || item.mainImage || item.image) {
              setImagePreview(item.imageUrl || item.mainImage || item.image);
            }
            setGallery(normalizeImages(item.images).filter((u) => u !== (item.imageUrl || item.mainImage || item.image)));
            setUnits(item.stock !== undefined ? String(item.stock) : "");
            setTaxInfo(taxFormFromItem(item));
            const loaded = draftFromItem(item.options, Array.isArray(item.variants) ? item.variants : []);
            setVariantDraft(loaded);
            setSavedRows(loaded.rows);
            setVariantsUnknown(!Array.isArray(item.variants));
          }
        }
        setLoadFailed(!(itemRes.status === "fulfilled" && itemRes.value?.name));

        if (catRes.status === "fulfilled" && catRes.value.ok) {
          const data = await catRes.value.json().catch(() => null);
          const list =
            data?.data?.categories ||
            data?.categories ||
            data?.data ||
            (Array.isArray(data) ? data : []);

          if (Array.isArray(list) && list.length > 0) {
            const normalized = list.map((item: any, idx: number) => {
              if (typeof item === "string") return { id: item, name: item };
              return {
                id: item.id || item.categoryId || item.name || `cat-${idx}`,
                name: item.name || item.categoryName || `Category ${idx + 1}`,
              };
            });
            setCategories(normalized);
          }
        }

        if (merRes.status === "fulfilled" && merRes.value.ok) {
          const data = await merRes.value.json().catch(() => null);
          const list =
            data?.data?.merchants ||
            data?.merchants ||
            data?.data ||
            (Array.isArray(data) ? data : []);

          if (Array.isArray(list) && list.length > 0) {
            setMerchants(list);
          }
        }
      } catch (err) {
        console.error("Error loading product details:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDetails();
  }, [id]);

  // Image file upload & preview
  const handleImageFileChange = async (file: File) => {
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setProduct((prev) => ({ ...prev, mainImage: file.name }));

    const formData = new FormData();
    formData.append("uploadedFile", file);
    formData.append("file", file);

    try {
      const response = await apiClient.post("/main-image", formData, {
        headers: {},
        authType: "seller",
      });
      if (response.ok) {
        const data = await response.json().catch(() => null);
        if (data?.imageUrl || data?.url || data?.path) {
          setProduct((prev) => ({
            ...prev,
            mainImage: data.imageUrl || data.url || data.path,
          }));
        }
        toast.success("Image uploaded!");
      } else {
        toast.error(response.status === 401 ? "Your seller session expired. Please sign in again." : `Image upload failed (${response.status}).`);
      }
    } catch {
      // Keep local preview
    }
  };

  // Update product
  const handleUpdateProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!product.title.trim()) {
      toast.error("Please enter a product title");
      return;
    }
    if (!product.price || Number(product.price) <= 0) {
      toast.error("Please enter a valid product price");
      return;
    }

    if (taxInfo.chargeDelivery && !(Number(taxInfo.shippingFee) > 0)) {
      toast.error("Enter the delivery charge, or choose free delivery");
      return;
    }
    const variantsChanged = variantDraft.rows !== savedRows;
    const variantBody = variantsChanged
      ? draftToPayload(variantDraft, String(product.productId || id))
      : null;
    if (variantBody && "error" in variantBody) {
      toast.error(variantBody.error);
      return;
    }

    setIsUpdating(true);

    try {
      const updatePid = String(product.productId || id);
      await itemsApi.updateItem(updatePid, {
        internalName: product.internalName?.trim() || product.title.trim(),
        currencyUomId: product.currencyUomId?.trim() || "INR",
        productId: updatePid,
        price: Number(product.price) || 0,
        name: product.title.trim(),
        description: product.description.trim(),
        productTypeId: product.productTypeId?.trim() || "FINISHED_GOOD",
        categoryId: product.categoryId,
        imageUrl: product.mainImage,
        images: gallery,
        originalPrice: Number(product.compareAtPrice) || undefined,
        brand: product.manufacturer.trim(),
        // "Out of Stock" always means zero units
        stock: product.inStock === 0 ? 0 : units === "" ? undefined : Number(units),
        ...taxPayload(taxInfo),
        ...(variantBody || {}),
      });
      if (variantBody) {
        // Keep the new ids, so saving again updates these variants instead of adding more
        const saved = draftFromItem(variantBody.options, variantBody.variants);
        setVariantDraft(saved);
        setSavedRows(saved.rows);
      }

      toast.success("Product updated.");
      const saved = await itemsApi.getItemById(updatePid).catch(() => null);
      if (saved && !taxWasKept(saved, taxInfo)) toast.error(TAX_NOT_SAVED, { duration: 8000 });
    } catch (error: any) {
      console.error("Error updating product via PUT /items:", error);
      toast.error(error?.message || "Could not update the product.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async () => {
    if (!confirm("Are you sure you want to permanently delete this product?")) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await apiClient.delete(`/items/${id}`);
      if (res.ok || res.status === 200 || res.status === 204) {
        toast.success("Product removed successfully");
        router.push("/admin/products");
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.message || "Cannot delete product (foreign key constraint or server error)");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
        <DashboardSidebar />
        <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-hidden" aria-busy="true" aria-label="Loading product">
          <div className="animate-pulse">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
              <div className="space-y-3">
                <div className="h-3 w-28 rounded-md bg-[#E5E8EF]" />
                <div className="h-8 w-64 rounded-lg bg-[#E5E8EF]" />
                <div className="h-3 w-48 rounded-md bg-[#E5E8EF]" />
              </div>
              <div className="flex gap-3">
                <div className="h-10 w-24 rounded-xl bg-[#E5E8EF]" />
                <div className="h-10 w-32 rounded-xl bg-[#E5E8EF]" />
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <div className="w-7 h-7 rounded-lg bg-[#E5E8EF]" />
              <div className="h-4 w-40 rounded-md bg-[#E5E8EF]" />
            </div>
            <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            </div>
            <div className="h-28 w-full rounded-xl bg-[#E5E8EF]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <div className="w-7 h-7 rounded-lg bg-[#E5E8EF]" />
              <div className="h-4 w-40 rounded-md bg-[#E5E8EF]" />
            </div>
            <div className="h-36 w-full rounded-xl border-2 border-dashed border-[#E5E8EF] bg-[#F6F8FC]" />
            <div className="grid grid-cols-4 gap-3">
              <div className="aspect-square rounded-xl bg-[#E5E8EF]" />
              <div className="aspect-square rounded-xl bg-[#E5E8EF]" />
              <div className="aspect-square rounded-xl bg-[#E5E8EF]" />
              <div className="aspect-square rounded-xl bg-[#E5E8EF]" />
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <div className="w-7 h-7 rounded-lg bg-[#E5E8EF]" />
              <div className="h-4 w-40 rounded-md bg-[#E5E8EF]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            </div>
          </div>
              </div>

              <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <div className="w-7 h-7 rounded-lg bg-[#E5E8EF]" />
              <div className="h-4 w-40 rounded-md bg-[#E5E8EF]" />
            </div>
            <div className="aspect-square w-full rounded-xl bg-[#E5E8EF]" />
            <div className="h-3.5 w-3/4 rounded-md bg-[#E5E8EF]" />
            <div className="h-3.5 w-1/3 rounded-md bg-[#E5E8EF]" />
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <div className="w-7 h-7 rounded-lg bg-[#E5E8EF]" />
              <div className="h-4 w-40 rounded-md bg-[#E5E8EF]" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#E5E8EF]" />
              <div className="h-10 w-full rounded-xl bg-[#E5E8EF]" />
            </div>
          </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loadFailed) {
    // Saving a blank form would wipe the product, so offer a retry instead
    return (
      <div className="bg-[#F6F8FC] min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-sm font-bold text-[#111B3C]">The product details could not be loaded.</p>
        <button type="button" onClick={() => window.location.reload()}
          className="px-5 py-2.5 text-xs font-bold rounded-xl bg-[#FF6B35] text-white">
          Try again
        </button>
        <Link href="/admin/products" className="text-xs font-bold text-[#737B8C]">Back to products</Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Page Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-[#737B8C]">
              <Link
                href="/admin/products"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Products</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">Edit Product</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiBox />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                {product.title || "Edit Product"}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              ID: <span className="font-mono text-[#111B3C]">{id}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDeleteProduct}
              disabled={isDeleting}
              type="button"
              className="px-4 py-2.5 text-xs font-bold rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-all shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <FiTrash2 className="text-sm" />
              <span>{isDeleting ? "Deleting..." : "Delete Product"}</span>
            </button>

            <button
              onClick={() => handleUpdateProduct()}
              disabled={isUpdating}
              type="button"
              className="px-5 py-2.5 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#E85A26] transition-all shadow-xs flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isUpdating ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
        </div>

        {/* Main Form Grid */}
        <form onSubmit={handleUpdateProduct} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT 2 COLS */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card 1: General Info */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiInfo className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">General Information</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Product Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={product.title}
                    onChange={(e) =>
                      setProduct({
                        ...product,
                        title: e.target.value,
                        slug: isCustomSlug ? product.slug : convertSlugToURLFriendly(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#111B3C]">
                      URL Slug <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCustomSlug(!isCustomSlug)}
                      className="text-[11px] text-[#737B8C] hover:text-[#111B3C] font-semibold underline"
                    >
                      {isCustomSlug ? "Auto-generate" : "Customize URL"}
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#A3A3A3] font-mono">
                      /product/
                    </span>
                    <input
                      type="text"
                      required
                      readOnly={!isCustomSlug}
                      value={product.slug}
                      onChange={(e) =>
                        setProduct({
                          ...product,
                          slug: convertSlugToURLFriendly(e.target.value),
                        })
                      }
                      className={`w-full pl-20 pr-3.5 py-2.5 text-sm font-mono rounded-xl border ${
                        isCustomSlug
                          ? "border-[#111B3C] bg-white text-[#111B3C]"
                          : "border-[#E5E8EF] bg-[#F5F5F5] text-[#525252]"
                      } focus:outline-none transition-all shadow-2xs`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      Brand / Manufacturer <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={product.manufacturer}
                      onChange={(e) =>
                        setProduct({ ...product, manufacturer: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      SKU / Barcode
                    </label>
                    <input
                      type="text"
                      value={product.sku}
                      onChange={(e) =>
                        setProduct({ ...product, sku: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>

                {/* Product Type & Currency Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      Product Type
                    </label>
                    <select
                      value={product.productTypeId || "FINISHED_GOOD"}
                      onChange={(e) =>
                        setProduct({ ...product, productTypeId: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    >
                      <option value="FINISHED_GOOD">Finished product</option>
                      <option value="DIGITAL_GOOD">Digital product</option>
                      <option value="SERVICE">Service</option>
                      <option value="RAW_MATERIAL">Raw material</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      Currency
                    </label>
                    <input
                      type="text"
                      placeholder="INR"
                      value={product.currencyUomId}
                      onChange={(e) =>
                        setProduct({ ...product, currencyUomId: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#111B3C]">
                      Product Description <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] text-[#A3A3A3]">
                      {product.description?.length || 0} characters
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    required
                    value={product.description}
                    onChange={(e) =>
                      setProduct({ ...product, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Media */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#F5F5F5]">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                    <FiImage className="text-sm" />
                  </span>
                  <h2 className="text-sm font-bold text-[#111B3C]">Media & Visual Assets</h2>
                </div>
                <div className="flex items-center gap-1 bg-[#F5F5F5] p-1 rounded-lg text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTab("file")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      activeTab === "file"
                        ? "bg-white text-[#111B3C] shadow-2xs"
                        : "text-[#737B8C] hover:text-[#111B3C]"
                    }`}
                  >
                    File Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("url")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      activeTab === "url"
                        ? "bg-white text-[#111B3C] shadow-2xs"
                        : "text-[#737B8C] hover:text-[#111B3C]"
                    }`}
                  >
                    Image URL
                  </button>
                </div>
              </div>

              {activeTab === "file" ? (
                <div>
                  <label
                    htmlFor="product-image-upload-edit"
                    className="border-2 border-dashed border-[#E5E8EF] hover:border-[#111B3C] rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#F6F8FC] hover:bg-[#F5F5F5]"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E8EF] flex items-center justify-center text-[#737B8C] mb-3 shadow-2xs">
                      <FiUploadCloud className="text-xl" />
                    </div>
                    <p className="text-xs font-bold text-[#111B3C]">
                      Click to upload or drag and drop new asset
                    </p>
                    <p className="text-[11px] text-[#737B8C] mt-1">
                      PNG, JPG, WEBP, or SVG
                    </p>
                    <input
                      id="product-image-upload-edit"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e: any) => {
                        if (e.target.files?.[0]) {
                          handleImageFileChange(e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Direct Image URL
                  </label>
                  <input
                    type="url"
                    value={product.mainImage}
                    onChange={(e) => {
                      setProduct({ ...product, mainImage: e.target.value });
                      setImagePreview(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>
              )}

              {(imagePreview || product.mainImage) && (
                <div className="mt-4 p-4 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-lg border border-[#E5E8EF] bg-white flex items-center justify-center overflow-hidden flex-shrink-0 p-1">
                      {imagePreview && (imagePreview.startsWith("blob:") || imagePreview.startsWith("http") || imagePreview.startsWith("/")) ? (
                        <Image
                          src={imagePreview.startsWith("blob:") || imagePreview.startsWith("http") ? imagePreview : `/${imagePreview.replace(/^\//, "")}`}
                          alt="Product preview"
                          width={48}
                          height={48}
                          className="max-h-full w-auto object-contain"
                          unoptimized
                        />
                      ) : (
                        <span className="text-xl">📦</span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#111B3C] truncate max-w-[200px] sm:max-w-xs">
                        {product.mainImage || "Uploaded asset"}
                      </p>
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md mt-0.5 inline-block">
                        Active storefront visual
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setProduct({ ...product, mainImage: "" });
                    }}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1"
                  >
                    <FiTrash2 className="text-sm" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              )}

              <ImageGalleryEditor value={gallery} onChange={setGallery} />
            </div>

            {/* Card 3: Inventory */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiPackage className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Inventory & Fulfillment</h2>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Stock Availability Status
                </label>
                <select
                  value={product.inStock}
                  onChange={(e) =>
                    setProduct({ ...product, inStock: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                >
                  <option value={1}>In Stock (Available for Purchase)</option>
                  <option value={0}>Out of Stock (Disabled in Catalog)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">Units in Stock</label>
                <input
                  type="number"
                  min="0"
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                />
              </div>
            </div>

            <TaxFields
              value={taxInfo}
              price={Number(product.price) || 0}
              onChange={setTaxInfo}
            />

            <VariantsEditor
              draft={variantDraft}
              onChange={setVariantDraft}
              price={String(product.price ?? "")}
              originalPrice={String(product.compareAtPrice ?? "")}
              notice={
                variantsUnknown
                  ? "Saved variants could not be loaded. Creating variants here will replace any that already exist."
                  : undefined
              }
            />
          </div>

          {/* RIGHT 1 COL */}
          <div className="lg:col-span-1 space-y-6">
            {/* Pricing */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <MdCurrencyRupee className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Pricing Structure</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Sale Price (₹ INR) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#737B8C]">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={product.price}
                      onChange={(e) =>
                        setProduct({ ...product, price: e.target.value })
                      }
                      className="w-full pl-8 pr-3.5 py-2.5 text-sm font-bold rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Original Price
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#737B8C]">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={product.compareAtPrice}
                      onChange={(e) =>
                        setProduct({ ...product, compareAtPrice: e.target.value })
                      }
                      className="w-full pl-8 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Organization */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiLayers className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Organization</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Category
                  </label>
                  <select
                    value={product.categoryId}
                    onChange={(e) =>
                      setProduct({ ...product, categoryId: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Merchant / Vendor
                  </label>
                  <select
                    value={product.merchantId}
                    onChange={(e) =>
                      setProduct({ ...product, merchantId: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  >
                    {merchants.length === 0 ? (
                      <option value="">Default Storefront Vendor</option>
                    ) : (
                      merchants.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Live Storefront Card Preview */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#F5F5F5]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-[#111B3C]">Live Card Preview</span>
                </div>
                <Link
                  href={`/product/${product.slug || id}`}
                  target="_blank"
                  className="text-[10px] uppercase font-bold text-[#737B8C] hover:text-[#111B3C] flex items-center gap-1"
                >
                  <span>View Live</span>
                  <FiExternalLink />
                </Link>
              </div>

              <div className="rounded-xl border border-[#E5E8EF] bg-white p-4 shadow-xs">
                <div className="h-36 rounded-lg bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center p-2 mb-3 overflow-hidden">
                  {imagePreview || product.mainImage ? (
                    <Image
                      src={
                        imagePreview && (imagePreview.startsWith("blob:") || imagePreview.startsWith("http"))
                          ? imagePreview
                          : `/${(product.mainImage || imagePreview || "").replace(/^\//, "")}`
                      }
                      alt={product.title || "Preview"}
                      width={120}
                      height={120}
                      className="max-h-full w-auto object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="text-center">
                      <FiImage className="text-2xl text-[#A3A3A3] mx-auto mb-1" />
                      <span className="text-[10px] text-[#A3A3A3] font-medium">No image asset</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C]">
                    {product.manufacturer || "Manufacturer"}
                  </span>
                  <h3 className="text-xs font-bold text-[#111B3C] line-clamp-1">
                    {product.title || "Product Title Preview"}
                  </h3>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-sm font-black text-[#111B3C] font-display">
                      {formatPrice(product.price)}
                    </span>
                    {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price || 0) && (
                      <span className="text-xs text-[#A3A3A3] line-through font-semibold">
                        {formatPrice(product.compareAtPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Save Action */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3.5 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#E85A26] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isUpdating ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="text-base" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DashboardProductDetails;
