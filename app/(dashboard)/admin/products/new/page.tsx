"use client";
import { formatPrice } from "@/lib/money";
import { MdCurrencyRupee } from "react-icons/md";

import React, { useEffect, useState } from "react";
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
import TaxFields, { EMPTY_TAX_FORM, TAX_NOT_SAVED, taxFormFromItem, taxPayload, taxWasKept } from "@/components/TaxFields";
import { EMPTY_VARIANT_DRAFT, draftFromItem, draftToPayload, type VariantDraft } from "@/lib/variantDraft";
import {
  FiArrowLeft,
  FiBox,
  FiCheck,
  FiEye,
  FiImage,
  FiLayers,
  FiPackage,
  FiSave,
  FiTag,
  FiTrash2,
  FiTruck,
  FiUploadCloud,
  FiX,
  FiInfo,
} from "react-icons/fi";
import { FEATURES } from "@/lib/features";

interface ProductFormData {
  productId?: string;
  internalName?: string;
  currencyUomId?: string;
  productTypeId?: string;
  merchantId: string;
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
}

const AddNewProductPage = () => {
  const router = useRouter();

  const [product, setProduct] = useState<ProductFormData>({
    productId: "",
    internalName: "",
    currencyUomId: "INR",
    productTypeId: "FINISHED_GOOD",
    merchantId: "",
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
  const [categories, setCategories] = useState<any[]>([]);
  const [merchants, setMerchants] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isCustomSlug, setIsCustomSlug] = useState(false);
  const [activeTab, setActiveTab] = useState<"file" | "url">("file");

  // Fetch live categories and merchants on load
  useEffect(() => {
    const fetchMetadata = async () => {
      setLoadingData(true);
      try {
        const [catRes, merRes] = await Promise.allSettled([
          apiClient.get("/categories"),
          apiClient.get("/merchants"),
        ]);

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
            setProduct((prev) => ({
              ...prev,
              categoryId: prev.categoryId || normalized[0]?.id || "",
            }));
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
            setProduct((prev) => ({
              ...prev,
              merchantId: prev.merchantId || list[0]?.id || "",
            }));
          }
        }
      } catch (err) {
        console.error("Failed to load product metadata:", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchMetadata();
  }, []);

  // Auto-generate slug when title changes unless manually edited
  const handleTitleChange = (val: string) => {
    setProduct((prev) => ({
      ...prev,
      title: val,
      internalName: prev.internalName ? prev.internalName : val,
      slug: isCustomSlug ? prev.slug : convertSlugToURLFriendly(val),
      productId: prev.productId ? prev.productId : (prev.sku || convertSlugToURLFriendly(val)),
    }));
  };

  // Image file upload & preview
  const handleImageFileChange = async (file: File) => {
    if (!file) return;

    // Create local preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setProduct((prev) => ({ ...prev, mainImage: file.name }));

    // Upload to server if needed
    const formData = new FormData();
    formData.append("uploadedFile", file);
    formData.append("file", file);

    try {
      const response = await apiClient.post("/main-image", formData, {
        headers: {}, // let browser set multipart boundary
      });
      if (response.ok) {
        const data = await response.json().catch(() => null);
        if (data?.imageUrl || data?.url || data?.path) {
          setProduct((prev) => ({
            ...prev,
            mainImage: data.imageUrl || data.url || data.path,
          }));
        }
        toast.success("Image uploaded successfully!");
      }
    } catch {
      // Keep local name / preview
    }
  };

  // Submit product creation via POST /items & local DB
  const handleCreateProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!product.title.trim()) {
      toast.error("Please enter a product title / name");
      return;
    }
    if (!product.price || Number(product.price) < 0) {
      toast.error("Please enter a valid product price");
      return;
    }
    if (!product.manufacturer.trim()) {
      toast.error("Please enter a manufacturer or brand");
      return;
    }
    if (!product.description.trim()) {
      toast.error("Please enter a product description");
      return;
    }

    if (taxInfo.gstRate === "") {
      toast.error("Select the GST % for this product");
      return;
    }
    if (taxInfo.chargeDelivery && !(Number(taxInfo.shippingFee) > 0)) {
      toast.error("Enter the delivery charge, or choose free delivery");
      return;
    }

    const assignedProductId = String(
      product.productId?.trim() ||
      product.sku?.trim() ||
      product.slug?.trim() ||
      convertSlugToURLFriendly(product.title)
    ).trim();

    if (!assignedProductId) {
      toast.error("Product ID is required");
      return;
    }

    if (!variantDraft.rows.length && variantDraft.options.some((o) => o.values.trim())) {
      toast.error("Click \"Create variants\", or clear the size/colour values");
      return;
    }
    const variantBody = draftToPayload(variantDraft, assignedProductId);
    if ("error" in variantBody) {
      toast.error(variantBody.error);
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Execute POST /items
      // Headers: Accept: application/json, Content-Type: application/json
      // Body: { internalName, currencyUomId, productId, price, name, description, sku, productTypeId }
      const itemsPayload = {
        internalName: (product.internalName?.trim() || product.title.trim()),
        currencyUomId: product.currencyUomId?.trim() || "INR",
        productId: assignedProductId,
        price: Number(product.price) || 0,
        name: product.title.trim(),
        description: product.description.trim(),
        sku: product.sku?.trim() || assignedProductId,
        productTypeId: product.productTypeId?.trim() || "FINISHED_GOOD",
        categoryId: product.categoryId,
        imageUrl: product.mainImage,
        originalPrice: Number(product.compareAtPrice) || undefined,
        brand: product.manufacturer.trim(),
        // "Out of Stock" always means zero units
        stock: product.inStock === 0 ? 0 : units === "" ? undefined : Number(units),
        ...taxPayload(taxInfo),
        ...(variantBody.variants.length ? variantBody : {}),
      };

      const res = await itemsApi.createItem(itemsPayload);

      toast.success(`Product ${assignedProductId} published.`);
      const saved = await itemsApi.getItemById(assignedProductId).catch(() => null);
      if (saved && !taxWasKept(saved, taxInfo)) toast.error(TAX_NOT_SAVED, { duration: 8000 });
      router.push("/admin/products");
    } catch (error: any) {
      console.error("Error creating product via POST /items:", error);
      toast.error(error?.message || "Could not create the product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Page Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-[#737B8C]">
              <Link
                href="/admin/products"
                className="hover:text-[#FF6B35] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Products</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">Add New Product</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-[#FF6B35] flex items-center justify-center text-xs">
                <FiBox />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Add New Product
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Add details, pricing and images.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/products"
              className="px-4 py-2.5 text-xs font-bold rounded-xl border border-[#E5E8EF] bg-white text-[#737B8C] hover:text-[#111B3C] hover:border-[#D4D4D4] transition-all shadow-2xs"
            >
              Cancel
            </Link>
            <button
              onClick={() => handleCreateProduct()}
              disabled={isSubmitting}
              type="button"
              className="px-5 py-2.5 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#e85a26] transition-all shadow-md shadow-[#FF6B35]/20 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <FiSave className="text-sm" />
                  <span>Publish Product</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Grid: Form Left (2 Cols) + Sidebar Right (1 Col) */}
        <form onSubmit={handleCreateProduct} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ───────────────────────────────────────────────────────────── */}
          {/* LEFT 2 COLUMNS: Main Product Content */}
          {/* ───────────────────────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card 1: General Information */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiInfo className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">General Information</h2>
              </div>

              <div className="space-y-4">
                {/* Product Title */}
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Product Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cotton Flannel Shirt"
                    value={product.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                {/* Slug Auto-generator */}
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

                {/* Product ID & Internal Name Row (POST /items) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      Product ID <span className="text-[#A3A3A3] font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 12, PROD-101, or SKU-01"
                      value={product.productId}
                      onChange={(e) =>
                        setProduct({ ...product, productId: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      Internal Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. COTTON-SHIRT"
                      value={product.internalName}
                      onChange={(e) =>
                        setProduct({ ...product, internalName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>

                {/* Manufacturer & SKU Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      Brand / Manufacturer <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Your brand name"
                      value={product.manufacturer}
                      onChange={(e) =>
                        setProduct({ ...product, manufacturer: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                      SKU / Barcode <span className="text-[#A3A3A3] font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. SKU-SHIRT-01"
                      value={product.sku}
                      onChange={(e) =>
                        setProduct({ ...product, sku: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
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
                      value={product.productTypeId}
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

                {/* Description */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#111B3C]">
                      Product Description <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] text-[#A3A3A3]">
                      {product.description.length} characters
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    required
                    placeholder="Describe the product..."
                    value={product.description}
                    onChange={(e) =>
                      setProduct({ ...product, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Media & Image Assets */}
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
                    htmlFor="product-image-upload"
                    className="border-2 border-dashed border-[#E5E8EF] hover:border-[#111B3C] rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#F6F8FC] hover:bg-[#F5F5F5]"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E8EF] flex items-center justify-center text-[#737B8C] mb-3 shadow-2xs">
                      <FiUploadCloud className="text-xl" />
                    </div>
                    <p className="text-xs font-bold text-[#111B3C]">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-[11px] text-[#737B8C] mt-1">
                      PNG, JPG, WEBP, or SVG (Up to 10MB)
                    </p>
                    <input
                      id="product-image-upload"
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
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/... or /macbook pro 16.png"
                      value={product.mainImage}
                      onChange={(e) => {
                        setProduct({ ...product, mainImage: e.target.value });
                        setImagePreview(e.target.value);
                      }}
                      className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>
              )}

              {/* Image Preview & Active Selection Display */}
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
                        Ready for storefront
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
            </div>

            {/* Card 3: Inventory & Stock Settings */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiPackage className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Inventory & Fulfillment</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Initial Units Count <span className="text-[#A3A3A3] font-normal">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 50"
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>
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
            />
          </div>

          {/* ───────────────────────────────────────────────────────────── */}
          {/* RIGHT 1 COLUMN: Sidebar Metadata & Live Card Preview */}
          {/* ───────────────────────────────────────────────────────────── */}
          <div className="lg:col-span-1 space-y-6">
            {/* Sidebar Card 1: Pricing */}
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
                    Base Sale Price (₹ INR) <span className="text-red-500">*</span>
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
                      placeholder="0.00"
                      value={product.price}
                      onChange={(e) =>
                        setProduct({ ...product, price: e.target.value })
                      }
                      className="w-full pl-8 pr-3.5 py-2.5 text-sm font-bold rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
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
                      placeholder="0.00"
                      value={product.compareAtPrice}
                      onChange={(e) =>
                        setProduct({ ...product, compareAtPrice: e.target.value })
                      }
                      className="w-full pl-8 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Card 2: Organization & Merchant */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiLayers className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Organization</h2>
              </div>

              <div className="space-y-4">
                {/* Category Selection */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#111B3C]">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <Link
                      href="/admin/categories"
                      className="text-[11px] text-[#737B8C] hover:text-[#111B3C] font-semibold underline"
                    >
                      + Manage
                    </Link>
                  </div>
                  <select
                    value={product.categoryId}
                    onChange={(e) =>
                      setProduct({ ...product, categoryId: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories found</option>
                    ) : (
                      categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Merchant Selection */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#111B3C]">
                      Merchant / Vendor
                    </label>
                    {FEATURES.merchants && (
                      <Link
                        href="/admin/merchant"
                        className="text-[11px] text-[#737B8C] hover:text-[#111B3C] font-semibold underline"
                      >
                        + View All
                      </Link>
                    )}
                  </div>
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

            {/* Sidebar Card 3: Live Storefront Card Preview */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#F5F5F5]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-[#111B3C]">Live Card Preview</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-[#A3A3A3] tracking-wider">
                  Storefront View
                </span>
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

                <button
                  type="button"
                  disabled
                  className="mt-3 w-full py-1.5 text-[11px] font-bold bg-[#111B3C] text-white rounded-lg opacity-90 cursor-not-allowed"
                >
                  Add to Cart
                </button>
              </div>
            </div>

            {/* Bottom Primary Submit button for Mobile/Tablet convenience */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#E85A26] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Publishing Product...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="text-base" />
                    <span>Publish Product to Catalog</span>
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

export default AddNewProductPage;
