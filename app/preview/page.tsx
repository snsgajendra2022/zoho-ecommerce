"use client";
import { formatPrice } from "@/lib/money";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useThemeStore,
  themePresetsList,
  layoutPresetsList,
  headerPresetsList,
  footerPresetsList,
  categoryPresetsList,
  CategoryPreset,
} from "@/app/_zustand/themeStore";
import apiClient, { isSellerAuthenticated } from "@/lib/api";
import { useStorePreview } from "@/hooks/useStorePreview";
import { resolveCurrentSellerSlug } from "@/lib/bannerApi";
import {
  getSellerTheme,
  saveSellerTheme,
  ThemeConfiguration,
  ThemeId,
  LayoutId,
  HeaderStyle,
  FooterStyle,
  CategoryStyle,
  FontFamily,
  BorderRadius,
} from "@/lib/themeApi";
import {
  FiMonitor,
  FiTablet,
  FiSmartphone,
  FiSave,
  FiArrowLeft,
  FiSearch,
  FiShoppingCart,
  FiHeart,
  FiTruck,
  FiStar,
  FiArrowRight,
  FiGrid,
} from "react-icons/fi";
import { MdPalette } from "react-icons/md";
import toast from "react-hot-toast";

function resolveImageSrc(src?: string | null): string {
  if (!src || typeof src !== "string" || !src.trim()) {
    return "/product_placeholder.jpg";
  }
  const trimmed = src.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  const clean = trimmed.replace(/^\/+/, "");
  return `/${clean || "product_placeholder.jpg"}`;
}

function PreviewContent() {
  const searchParams = useSearchParams();
  const {
    themeId,
    layoutId,
    headerStyle,
    footerStyle,
    categoryStyle,
    fontFamily,
    borderRadius,
    setThemeId,
    setLayoutId,
    setHeaderStyle,
    setFooterStyle,
    setCategoryStyle,
    setFontFamily,
    setBorderRadius,
  } = useThemeStore();

  const [products, setProducts] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const handleCategoryClick = async (cat: { id?: string | number; categoryId?: string | number; category_id?: string | number; name?: string; categoryName?: string }) => {
    const rawCatId = cat.categoryId || cat.id || cat.category_id || cat.name;
    if (!rawCatId) return;

    const catIdStr = String(rawCatId).trim();
    if (catIdStr.toLowerCase() === "all") {
      if (allProducts.length > 0) setProducts(allProducts);
      return;
    }

    try {
      const inputObj = {
        id: catIdStr,
        categoryId: catIdStr,
      };
      const inputParam = encodeURIComponent(JSON.stringify(inputObj));
      const res = await apiClient.get(`/products/by-category?input=${inputParam}`);
      if (res.ok) {
        const json = await res.json().catch(() => null);
        const data = json?.data || json;
        const list = data?.products || data?.categories?.[0]?.products;
        if (Array.isArray(list)) {
          const mapped = list.map((item: any, index: number) => {
            const pid = String(item.productId || item.item_id || item.id || `item-${index}`).trim();
            return {
              id: pid,
              productId: pid,
              title: item.name || item.internalName || `Item ${pid}`,
              name: item.name || item.internalName || `Item ${pid}`,
              sku: item.sku || pid,
              price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
              inStock: item.stock_on_hand !== undefined ? Number(item.stock_on_hand) > 0 : 1,
              mainImage: resolveImageSrc(item.mainImage || item.image),
              slug: pid,
              category: item.category?.name || item.categoryName || data?.categoryName || cat.name || "",
            };
          });
          setProducts(mapped);
        }
      }
    } catch (err) {
      console.error(`Error loading category ${catIdStr}:`, err);
    }
  };

  const shop = useStorePreview();
  useEffect(() => {
    setProducts(shop.products);
    setAllProducts(shop.products);
    setCategories(shop.categories);
  }, [shop]);

  // Query params or fallback to store
  const paramTheme = searchParams.get("theme");
  const paramLayout = searchParams.get("layout");
  const paramHeader = searchParams.get("header");
  const paramFooter = searchParams.get("footer");
  const paramCategory = searchParams.get("category");
  const paramFont = searchParams.get("font");
  const paramRadius = searchParams.get("radius");

  const [selectedThemeId, setSelectedThemeId] = useState<string>(
    paramTheme || themeId || "monochrome-neutral"
  );
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>(
    paramLayout || layoutId || "standard-grid"
  );
  const [selectedHeaderStyle, setSelectedHeaderStyle] = useState<string>(
    paramHeader || headerStyle || "standard-modern"
  );
  const [selectedFooterStyle, setSelectedFooterStyle] = useState<string>(
    paramFooter || footerStyle || "multi-column-detailed"
  );
  const [selectedCategoryStyle, setSelectedCategoryStyle] = useState<string>(
    paramCategory || categoryStyle || "circle"
  );
  const [selectedFont, setSelectedFont] = useState<string>(
    paramFont || fontFamily || "Inter"
  );
  const [selectedRadius, setSelectedRadius] = useState<string>(
    paramRadius || borderRadius || "12px"
  );

  const [viewMode, setViewMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [isSaved, setIsSaved] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // If seller is authenticated and no URL params override, load seller's saved theme from backend
  useEffect(() => {
    if (!isSellerAuthenticated() || paramTheme || paramLayout || paramHeader || paramFooter || paramCategory || paramFont || paramRadius) {
      return;
    }
    let cancelled = false;
    resolveCurrentSellerSlug().then(async (slug) => {
      if (!slug || cancelled) return;
      const res = await getSellerTheme(slug);
      if (cancelled || !res.ok || !res.data) return;
      setSelectedThemeId(res.data.themeId);
      setSelectedLayoutId(res.data.layoutId);
      setSelectedHeaderStyle(res.data.headerStyle);
      setSelectedFooterStyle(res.data.footerStyle);
      setSelectedCategoryStyle(res.data.categoryStyle);
      setSelectedFont(res.data.fontFamily);
      setSelectedRadius(res.data.borderRadius);
    });
    return () => {
      cancelled = true;
    };
  }, [paramTheme, paramLayout, paramHeader, paramFooter, paramCategory, paramFont, paramRadius]);

  useEffect(() => {
    const isDifferent =
      selectedThemeId !== themeId ||
      selectedLayoutId !== layoutId ||
      selectedHeaderStyle !== headerStyle ||
      selectedFooterStyle !== footerStyle ||
      selectedCategoryStyle !== categoryStyle ||
      selectedFont !== fontFamily ||
      selectedRadius !== borderRadius;
    setIsSaved(!isDifferent);
  }, [
    selectedThemeId,
    selectedLayoutId,
    selectedHeaderStyle,
    selectedFooterStyle,
    selectedCategoryStyle,
    selectedFont,
    selectedRadius,
    themeId,
    layoutId,
    headerStyle,
    footerStyle,
    categoryStyle,
    fontFamily,
    borderRadius,
  ]);

  const activeTheme =
    themePresetsList.find((t) => t.id === selectedThemeId) || themePresetsList[0];
  const activeLayout =
    layoutPresetsList.find((l) => l.id === selectedLayoutId) || layoutPresetsList[0];
  const activeHeader =
    headerPresetsList.find((h) => h.id === selectedHeaderStyle) || headerPresetsList[0];
  const activeFooter =
    footerPresetsList.find((f) => f.id === selectedFooterStyle) || footerPresetsList[0];
  const activeCategory =
    categoryPresetsList.find((c) => c.id === selectedCategoryStyle) || categoryPresetsList[0];

  const handleSaveTheme = async () => {
    if (isSaving) return;
    const config: ThemeConfiguration = {
      themeId: selectedThemeId as ThemeId,
      layoutId: selectedLayoutId as LayoutId,
      headerStyle: selectedHeaderStyle as HeaderStyle,
      footerStyle: selectedFooterStyle as FooterStyle,
      categoryStyle: selectedCategoryStyle as CategoryStyle,
      fontFamily: selectedFont as FontFamily,
      borderRadius: selectedRadius as BorderRadius,
    };

    if (isSellerAuthenticated()) {
      setIsSaving(true);
      try {
        const slug = await resolveCurrentSellerSlug();
        if (slug) {
          const res = await saveSellerTheme(slug, config);
          if (!res.ok) {
            toast.error(res.error || "Failed to save theme configuration.");
            return;
          }
          setIsSaved(true);
          toast.success(res.message || "Theme configuration saved successfully");
          return;
        }
      } finally {
        setIsSaving(false);
      }
    }

    setThemeId(config.themeId);
    setLayoutId(config.layoutId);
    setHeaderStyle(config.headerStyle);
    setFooterStyle(config.footerStyle);
    setCategoryStyle(config.categoryStyle);
    setFontFamily(config.fontFamily);
    setBorderRadius(config.borderRadius);
    setIsSaved(true);
    toast.success("Preview updated.");
  };

  const previewProducts = products.slice(0, activeLayout.productGridCols === 4 ? 8 : 6);

  return (
    <div className="min-h-screen bg-[#111B3C] text-white flex flex-col font-sans">
      {/* ── TOP FLOATING PREVIEW CONTROLS TOOLBAR ── */}
      <header className="sticky top-0 z-50 bg-[#111B3C]/95 backdrop-blur-md border-b border-[#1E2B58] px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Branding & Back */}
          <div className="flex items-center gap-4">
            <Link
              href="/admin/theme"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E2B58] hover:bg-[#2A3766] text-xs font-semibold text-white transition-colors border border-[#2A3766]"
            >
              <FiArrowLeft className="text-xs" />
              <span>Back to Admin</span>
            </Link>

            <div className="hidden sm:block">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <MdPalette className="text-[#FF6B35]" />
                Live Storefront Studio
              </span>
              <span className="text-[11px] text-[#AEB6D0] block">
                {activeTheme.name} • {activeLayout.name.split("(")[0]}
              </span>
            </div>
          </div>

          {/* Center: Live Switchers */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Dropdown */}
            <select
              value={selectedThemeId}
              onChange={(e) => setSelectedThemeId(e.target.value)}
              className="px-2.5 py-1.5 bg-[#1E2B58] border border-[#2A3766] rounded-lg text-xs font-semibold text-white focus:outline-none"
            >
              {themePresetsList.map((t) => (
                <option key={t.id} value={t.id}>
                  Palette: {t.name}
                </option>
              ))}
            </select>

            {/* Layout Dropdown */}
            <select
              value={selectedLayoutId}
              onChange={(e) => setSelectedLayoutId(e.target.value)}
              className="px-2.5 py-1.5 bg-[#1E2B58] border border-[#2A3766] rounded-lg text-xs font-semibold text-white focus:outline-none hidden md:block"
            >
              {layoutPresetsList.map((l) => (
                <option key={l.id} value={l.id}>
                  Layout: {l.name.split("(")[0]}
                </option>
              ))}
            </select>

            {/* Header Style Dropdown */}
            <select
              value={selectedHeaderStyle}
              onChange={(e) => setSelectedHeaderStyle(e.target.value)}
              className="px-2.5 py-1.5 bg-[#1E2B58] border border-[#2A3766] rounded-lg text-xs font-semibold text-white focus:outline-none hidden lg:block"
            >
              {headerPresetsList.map((h) => (
                <option key={h.id} value={h.id}>
                  Header: {h.name}
                </option>
              ))}
            </select>

            {/* Category Style Dropdown */}
            <select
              value={selectedCategoryStyle}
              onChange={(e) => setSelectedCategoryStyle(e.target.value)}
              className="px-2.5 py-1.5 bg-[#1E2B58] border border-[#2A3766] rounded-lg text-xs font-semibold text-white focus:outline-none hidden lg:block"
            >
              {categoryPresetsList.map((c) => (
                <option key={c.id} value={c.id}>
                  Category: {c.name}
                </option>
              ))}
            </select>

            {/* Footer Style Dropdown */}
            <select
              value={selectedFooterStyle}
              onChange={(e) => setSelectedFooterStyle(e.target.value)}
              className="px-2.5 py-1.5 bg-[#1E2B58] border border-[#2A3766] rounded-lg text-xs font-semibold text-white focus:outline-none hidden lg:block"
            >
              {footerPresetsList.map((f) => (
                <option key={f.id} value={f.id}>
                  Footer: {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Right: Device Viewport & Save */}
          <div className="flex items-center gap-2.5">
            {/* Viewport Toggles */}
            <div className="flex items-center p-0.5 bg-[#1E2B58] border border-[#2A3766] rounded-lg">
              <button
                onClick={() => setViewMode("desktop")}
                className={`p-1.5 rounded text-xs transition-all ${viewMode === "desktop" ? "bg-[#FF6B35] text-white" : "text-[#AEB6D0] hover:text-white"
                  }`}
                title="Desktop View"
              >
                <FiMonitor />
              </button>
              <button
                onClick={() => setViewMode("tablet")}
                className={`p-1.5 rounded text-xs transition-all ${viewMode === "tablet" ? "bg-[#FF6B35] text-white" : "text-[#AEB6D0] hover:text-white"
                  }`}
                title="Tablet View (768px)"
              >
                <FiTablet />
              </button>
              <button
                onClick={() => setViewMode("mobile")}
                className={`p-1.5 rounded text-xs transition-all ${viewMode === "mobile" ? "bg-[#FF6B35] text-white" : "text-[#AEB6D0] hover:text-white"
                  }`}
                title="Mobile View (380px)"
              >
                <FiSmartphone />
              </button>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveTheme}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${isSaved
                  ? "bg-[#1E2B58] text-white border border-[#2A3766] hover:bg-[#2A3766]"
                  : "bg-[#FF6B35] text-white hover:bg-[#E85A26]"
                }`}
            >
              <FiSave className="text-xs" />
              <span>{isSaved ? "Saved Active" : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── LIVE STOREFRONT PREVIEW WORKSPACE ── */}
      <main className="flex-1 flex justify-center items-start p-4 sm:p-8 bg-[#F6F8FC] overflow-y-auto">
        <div
          className={`transition-all duration-300 shadow-2xl overflow-hidden border min-h-[90vh] ${viewMode === "desktop"
              ? "w-full max-w-7xl"
              : viewMode === "tablet"
                ? "w-[768px]"
                : "w-[380px]"
            }`}
          style={{
            backgroundColor: activeTheme.colors.bg,
            borderColor: activeTheme.colors.border,
            borderRadius: selectedRadius,
            fontFamily: selectedFont === "Outfit" ? "var(--font-outfit), sans-serif" : "inherit",
          }}
        >
          {/* ───────────────────────────────────────────────────────── */}
          {/* 1. DYNAMIC HEADER SECTION */}
          {/* ───────────────────────────────────────────────────────── */}
          {selectedHeaderStyle === "standard-modern" && (
            <div>
              {/* Header Top */}
              <div
                className="px-6 py-2 border-b text-xs flex items-center justify-between"
                style={{
                  backgroundColor: activeTheme.colors.bg,
                  borderColor: activeTheme.colors.border,
                  color: activeTheme.colors.subtext,
                }}
              >
                <div className="flex items-center gap-2">
                  <FiTruck className="text-xs" style={{ color: activeTheme.colors.text }} />
                  <span style={{ color: activeTheme.colors.text }}>
                    Welcome to <strong>{shop.name}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-4">
                </div>
              </div>

              {/* Main Navigation Header */}
              <div
                className="px-6 lg:px-10 py-4 border-b flex items-center justify-between"
                style={{
                  backgroundColor: activeTheme.colors.headerBg,
                  borderColor: activeTheme.colors.border,
                }}
              >
                <span className="text-xl font-black tracking-tight" style={{ color: activeTheme.colors.text }}>
                  {shop.name}
                </span>

                <div className="hidden sm:flex items-center flex-1 max-w-md mx-8">
                  <div
                    className="w-full flex items-center gap-2.5 px-4 py-2 rounded-xl border text-xs shadow-xs"
                    style={{
                      backgroundColor: activeTheme.colors.card,
                      borderColor: activeTheme.colors.border,
                      color: activeTheme.colors.subtext,
                    }}
                  >
                    <FiSearch className="text-sm" />
                    <span>Search products...</span>
                  </div>
                </div>

                <div className="flex items-center gap-4" style={{ color: activeTheme.colors.text }}>
                  <FiHeart className="text-base cursor-pointer hover:opacity-75 transition-opacity" />
                  <div className="relative cursor-pointer">
                    <FiShoppingCart className="text-base hover:opacity-75 transition-opacity" />
                    <span
                      className="absolute -top-1.5 -right-2 text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-xs"
                      style={{
                        backgroundColor: activeTheme.colors.badgeBg,
                        color: activeTheme.colors.badgeText,
                      }}
                    >
                      3
                    </span>
                  </div>
                </div>
              </div>

              {/* Nav Strip */}
              <div
                className="px-6 lg:px-10 py-2.5 border-b flex items-center gap-4 text-xs font-semibold"
                style={{
                  backgroundColor: activeTheme.colors.bg,
                  borderColor: activeTheme.colors.border,
                  color: activeTheme.colors.text,
                }}
              >
                {shop.nav.map((label) => (<span key={label} style={{ color: activeTheme.colors.subtext }}>{label}</span>))}
              </div>
            </div>
          )}

          {selectedHeaderStyle === "minimal-floating" && (
            <div className="p-4 sm:p-6">
              <div
                className="px-6 py-3.5 border rounded-2xl flex items-center justify-between shadow-sm"
                style={{
                  backgroundColor: activeTheme.colors.card,
                  borderColor: activeTheme.colors.border,
                }}
              >
                <span className="text-lg font-black" style={{ color: activeTheme.colors.text }}>
                  {shop.name}
                </span>

                <div className="hidden sm:flex items-center gap-4 text-xs font-semibold" style={{ color: activeTheme.colors.text }}>
                  {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                </div>

                <div className="flex items-center gap-3" style={{ color: activeTheme.colors.text }}>
                  <FiSearch className="text-sm" />
                  <FiHeart className="text-sm" />
                  <span
                    className="px-3 py-1 rounded-xl text-xs font-bold"
                    style={{
                      backgroundColor: activeTheme.colors.button,
                      color: activeTheme.colors.buttonText,
                    }}
                  >
                    Cart (3)
                  </span>
                </div>
              </div>
            </div>
          )}

          {selectedHeaderStyle === "centered-luxury" && (
            <div>
              <div
                className="py-1.5 px-4 text-[10px] text-center font-bold uppercase tracking-widest border-b"
                style={{
                  backgroundColor: activeTheme.colors.bg,
                  borderColor: activeTheme.colors.border,
                  color: activeTheme.colors.text,
                }}
              >
                Welcome to {shop.name}
              </div>
              <div
                className="px-6 lg:px-10 py-5 border-b flex items-center justify-between"
                style={{
                  backgroundColor: activeTheme.colors.headerBg,
                  borderColor: activeTheme.colors.border,
                }}
              >
                <div className="hidden sm:flex items-center gap-4 text-xs font-semibold" style={{ color: activeTheme.colors.text }}>
                  {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                </div>

                <span className="text-xl font-black uppercase tracking-widest text-center" style={{ color: activeTheme.colors.text }}>
                  {shop.name}
                </span>

                <div className="flex items-center gap-3" style={{ color: activeTheme.colors.text }}>
                  <FiSearch className="text-sm" />
                  <FiShoppingCart className="text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* ───────────────────────────────────────────────────────── */}
          {/* 2. DYNAMIC HERO SECTION */}
          {/* ───────────────────────────────────────────────────────── */}
          {activeLayout.heroStyle === "slider" && (
            <div className="p-6 lg:p-10">
              <div
                className="p-8 sm:p-16 rounded-3xl border text-center flex flex-col items-center justify-center relative overflow-hidden shadow-xs"
                style={{
                  backgroundColor: activeTheme.colors.card,
                  borderColor: activeTheme.colors.border,
                  borderRadius: selectedRadius,
                }}
              >
                <span
                  className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 shadow-xs"
                  style={{
                    backgroundColor: activeTheme.colors.badgeBg,
                    color: activeTheme.colors.badgeText,
                  }}
                >
                  {shop.name}
                </span>
                <h1
                  className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-2xl leading-tight"
                  style={{ color: activeTheme.colors.text }}
                >
                  {shop.heroTitle}
                </h1>
                <p
                  className="text-xs sm:text-sm mt-3 max-w-lg leading-relaxed"
                  style={{ color: activeTheme.colors.subtext }}
                >
                  {shop.heroSubtitle}
                </p>
                <button
                  className="mt-6 px-6 py-3 text-xs sm:text-sm font-bold rounded-xl shadow-subtle transition-transform active:scale-95 flex items-center gap-2"
                  style={{
                    backgroundColor: activeTheme.colors.button,
                    color: activeTheme.colors.buttonText,
                    borderRadius: selectedRadius,
                  }}
                >
                  <span>{shop.heroButton}</span>
                  <FiArrowRight />
                </button>
              </div>
            </div>
          )}

          {activeLayout.heroStyle === "split" && (
            <div className="p-6 lg:p-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div
                  className="p-8 rounded-3xl border flex flex-col justify-between shadow-xs"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: activeTheme.colors.border,
                    borderRadius: selectedRadius,
                  }}
                >
                  <div>
                    <span
                      className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3"
                      style={{
                        backgroundColor: activeTheme.colors.badgeBg,
                        color: activeTheme.colors.badgeText,
                      }}
                    >
                      Featured
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold leading-tight" style={{ color: activeTheme.colors.text }}>
                      {shop.highlights[0]}
                    </h2>
                  </div>
                  <button
                    className="mt-6 self-start px-5 py-2.5 text-xs font-bold rounded-xl shadow-xs"
                    style={{
                      backgroundColor: activeTheme.colors.button,
                      color: activeTheme.colors.buttonText,
                      borderRadius: selectedRadius,
                    }}
                  >
                    Shop Now →
                  </button>
                </div>

                <div
                  className="p-8 rounded-3xl border flex flex-col justify-between shadow-xs"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: activeTheme.colors.border,
                    borderRadius: selectedRadius,
                  }}
                >
                  <div>
                    <span
                      className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3"
                      style={{
                        backgroundColor: activeTheme.colors.badgeBg,
                        color: activeTheme.colors.badgeText,
                      }}
                    >
                      Popular
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold leading-tight" style={{ color: activeTheme.colors.text }}>
                      {shop.highlights[1]}
                    </h2>
                  </div>
                  <button
                    className="mt-6 self-start px-5 py-2.5 text-xs font-bold rounded-xl shadow-xs"
                    style={{
                      backgroundColor: activeTheme.colors.button,
                      color: activeTheme.colors.buttonText,
                      borderRadius: selectedRadius,
                    }}
                  >
                    Shop Now →
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeLayout.heroStyle === "minimal-banner" && (
            <div
              className="px-8 lg:px-12 py-8 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{
                backgroundColor: activeTheme.colors.card,
                borderColor: activeTheme.colors.border,
              }}
            >
              <div>
                <h1 className="text-xl sm:text-2xl font-bold" style={{ color: activeTheme.colors.text }}>
                  {shop.name} Collection
                </h1>
                <p className="text-xs mt-1" style={{ color: activeTheme.colors.subtext }}>
                  {shop.heroSubtitle}
                </p>
              </div>
            </div>
          )}

          {/* ───────────────────────────────────────────────────────── */}
          {/* 3. DYNAMIC CATEGORY SHOWCASE SECTION */}
          {/* ───────────────────────────────────────────────────────── */}
          <div className="px-6 lg:px-10 py-6 border-b" style={{ borderColor: activeTheme.colors.border }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-tight" style={{ color: activeTheme.colors.text }}>
                  Shop By Category
                </h3>
                <p className="text-xs" style={{ color: activeTheme.colors.subtext }}>
                  Selected Style: {activeCategory.name}
                </p>
              </div>
              <span className="text-xs font-semibold flex items-center gap-1" style={{ color: activeTheme.colors.text }}>
                Explore All <FiArrowRight className="text-xs" />
              </span>
            </div>

            {selectedCategoryStyle === "circle" && (
              <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-2 scrollbar-hide">
                {(categories.length > 0 ? categories : []).map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat)}
                    className="flex flex-col items-center flex-shrink-0 cursor-pointer group"
                  >
                    <div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border flex items-center justify-center p-3 shadow-xs group-hover:scale-105 transition-transform"
                      style={{
                        backgroundColor: activeTheme.colors.card,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <span className="text-xl">📱</span>
                    </div>
                    <span className="text-xs font-bold mt-2 capitalize text-center" style={{ color: activeTheme.colors.text }}>
                      {cat.name?.replace("-", " ") || "Category"}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {selectedCategoryStyle === "bento" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {(categories.length > 0 ? categories : []).map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat)}
                    className="p-3.5 border rounded-2xl flex flex-col items-center text-center shadow-xs cursor-pointer hover:-translate-y-0.5 transition-transform"
                    style={{
                      backgroundColor: activeTheme.colors.card,
                      borderColor: activeTheme.colors.border,
                      borderRadius: selectedRadius,
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center p-2 mb-2 border"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <span className="text-lg">💻</span>
                    </div>
                    <span className="text-xs font-bold capitalize truncate w-full" style={{ color: activeTheme.colors.text }}>
                      {cat.name?.replace("-", " ") || "Category"}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {selectedCategoryStyle === "pill-scroll" && (
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <span
                  className="px-4 py-2 rounded-xl text-xs font-bold flex-shrink-0 border shadow-xs cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.colors.button,
                    color: activeTheme.colors.buttonText,
                    borderColor: activeTheme.colors.border,
                    borderRadius: selectedRadius,
                  }}
                >
                  All Items
                </span>
                {(categories.length > 0 ? categories : []).map((cat) => (
                  <span
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat)}
                    className="px-4 py-2 rounded-xl text-xs font-bold flex-shrink-0 border shadow-xs cursor-pointer hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor: activeTheme.colors.card,
                      color: activeTheme.colors.text,
                      borderColor: activeTheme.colors.border,
                      borderRadius: selectedRadius,
                    }}
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
            )}

            {selectedCategoryStyle === "card-grid" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(categories.length > 0 ? categories : []).slice(0, 6).map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat)}
                    className="p-4 border rounded-2xl flex items-center justify-between shadow-xs cursor-pointer hover:-translate-y-0.5 transition-transform"
                    style={{
                      backgroundColor: activeTheme.colors.card,
                      borderColor: activeTheme.colors.border,
                      borderRadius: selectedRadius,
                    }}
                  >
                    <div>
                      <h4 className="text-sm font-bold capitalize mt-1.5" style={{ color: activeTheme.colors.text }}>
                        {cat.name?.replace("-", " ") || "Category"}
                      </h4>
                      <span className="text-xs flex items-center gap-1 mt-0.5" style={{ color: activeTheme.colors.subtext }}>
                        Explore →
                      </span>
                    </div>
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center p-2 border"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <span className="text-xl">📦</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ───────────────────────────────────────────────────────── */}
          {/* 4. PRODUCTS GRID */}
          {/* ───────────────────────────────────────────────────────── */}
          <div className="px-6 lg:px-10 py-6 pb-12">
            <div
              className={`grid gap-4 ${activeLayout.productGridCols === 4
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}
            >
              {previewProducts.map((p) => (
                <div
                  key={p.id}
                  className="border p-4 flex flex-col justify-between shadow-xs"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: activeTheme.colors.border,
                    borderRadius: selectedRadius,
                  }}
                >
                  <div>
                    <div
                      className="h-40 rounded-xl flex items-center justify-center p-4 mb-3 overflow-hidden border"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <Image
                        src={resolveImageSrc(p.mainImage)}
                        alt={p.title || "Product image"}
                        width={120}
                        height={120}
                        className="max-h-full w-auto object-contain"
                      />
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold line-clamp-1" style={{ color: activeTheme.colors.text }}>
                      {p.title}
                    </h4>
                  </div>

                  <div className="mt-4 pt-3 border-t flex items-center justify-between" style={{ borderColor: activeTheme.colors.border }}>
                    <span className="text-base font-black font-display" style={{ color: activeTheme.colors.text }}>
                      {formatPrice(p.price)}
                    </span>
                    <button
                      className="px-3.5 py-1.5 text-xs font-bold rounded-xl shadow-xs"
                      style={{
                        backgroundColor: activeTheme.colors.button,
                        color: activeTheme.colors.buttonText,
                        borderRadius: selectedRadius,
                      }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ───────────────────────────────────────────────────────── */}
          {/* 4. DYNAMIC FOOTER SECTION */}
          {/* ───────────────────────────────────────────────────────── */}
          {selectedFooterStyle === "multi-column-detailed" && (
            <footer
              className="px-6 lg:px-10 py-8 border-t text-xs"
              style={{
                backgroundColor: activeTheme.colors.headerBg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.subtext,
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-6">
                <div>
                  <p className="font-bold text-sm mb-1" style={{ color: activeTheme.colors.text }}>{shop.name}</p>
                  <p className="text-xs">{shop.heroSubtitle}</p>
                </div>
                <div>
                  <p className="font-bold mb-1" style={{ color: activeTheme.colors.text }}>Categories</p>
                  <p className="text-xs">{shop.nav.join(" • ")}</p>
                </div>
                <div>
                  <p className="font-bold mb-1" style={{ color: activeTheme.colors.text }}>Customer Support</p>
                  <p className="text-xs">Help and contact</p>
                </div>
                <div>
                  <p className="font-bold mb-1" style={{ color: activeTheme.colors.text }}>Security</p>
                  <p className="text-xs">256-Bit SSL Encrypted Checkout</p>
                </div>
              </div>
              <div className="pt-4 border-t flex justify-between text-[11px]" style={{ borderColor: activeTheme.colors.border }}>
                <span>&copy; {new Date().getFullYear()} {shop.name}</span>
                <span>Active Header: <strong>{activeHeader.name}</strong> • Footer: <strong>{activeFooter.name}</strong></span>
              </div>
            </footer>
          )}

          {selectedFooterStyle === "minimal-clean" && (
            <footer
              className="px-6 lg:px-10 py-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
              style={{
                backgroundColor: activeTheme.colors.headerBg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.subtext,
              }}
            >
              <span className="font-bold text-sm" style={{ color: activeTheme.colors.text }}>{shop.name}</span>
              <div className="flex gap-4">
                {shop.nav.map((label) => (<span key={label}>{label}</span>))}
              </div>
              <span>&copy; {new Date().getFullYear()} {shop.name}</span>
            </footer>
          )}

          {selectedFooterStyle === "centered-newsletter" && (
            <footer
              className="px-6 lg:px-10 py-10 border-t text-center space-y-3"
              style={{
                backgroundColor: activeTheme.colors.headerBg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.subtext,
              }}
            >
              <p className="font-extrabold text-base" style={{ color: activeTheme.colors.text }}>
                Join the {shop.name} list
              </p>
              <p className="text-xs max-w-sm mx-auto">
                Subscribe for new arrivals and offers.
              </p>
              <div className="flex justify-center max-w-xs mx-auto gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Enter email address..."
                  className="px-3 py-1.5 text-xs rounded-lg border flex-1"
                  style={{ backgroundColor: activeTheme.colors.bg, borderColor: activeTheme.colors.border }}
                />
                <button
                  className="px-4 py-1.5 text-xs font-bold rounded-lg"
                  style={{ backgroundColor: activeTheme.colors.button, color: activeTheme.colors.buttonText }}
                >
                  Join
                </button>
              </div>
              <p className="text-[11px] pt-2">&copy; {new Date().getFullYear()} {shop.name}</p>
            </footer>
          )}
        </div>
      </main>
    </div>
  );
}

export default function StandaloneThemePreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#111B3C] flex items-center justify-center text-white text-xs">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Loading Live Storefront Preview...</span>
          </div>
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
