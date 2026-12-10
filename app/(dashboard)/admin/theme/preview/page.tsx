"use client";
import { formatPrice } from "@/lib/money";

import React, { useState, useEffect } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Image from "next/image";
import Link from "next/link";
import {
  themePresetsList,
  layoutPresetsList,
  headerPresetsList,
  footerPresetsList,
  categoryPresetsList,
} from "@/app/_zustand/themeStore";
import { useSellerTheme } from "@/hooks/useSellerTheme";
import { ThemeId, LayoutId, CategoryStyle } from "@/lib/themeApi";
import { ThemeErrorAlert } from "@/components/admin/ThemeToolbar";
import apiClient from "@/lib/api";
import { useStorePreview } from "@/hooks/useStorePreview";
import {
  FiMonitor,
  FiTablet,
  FiSmartphone,
  FiExternalLink,
  FiSave,
  FiRotateCcw,
  FiShoppingCart,
  FiHeart,
  FiSearch,
  FiArrowRight,
  FiArrowLeft,
  FiTruck,
  FiStar,
  FiCreditCard,
} from "react-icons/fi";
import toast from "react-hot-toast";

const ThemePreviewStudioPage = () => {
  const {
    draftConfig,
    isLoading: isThemeLoading,
    isSaving,
    isDirty,
    published,
    loadError,
    saveError,
    fetchTheme,
    updateDraft,
    saveAndPublish,
  } = useSellerTheme();

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const shop = useStorePreview();
  useEffect(() => {
    setProducts(shop.products);
    setCategories(shop.categories);
  }, [shop]);

  const draftThemeId = draftConfig.themeId;
  const draftLayoutId = draftConfig.layoutId;
  const draftHeaderStyle = draftConfig.headerStyle;
  const draftFooterStyle = draftConfig.footerStyle;
  const draftCategoryStyle = draftConfig.categoryStyle;
  const draftFont = draftConfig.fontFamily;
  const draftRadius = draftConfig.borderRadius;
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const isSaved = !isDirty && published;

  const activeTheme =
    themePresetsList.find((t) => t.id === draftThemeId) || themePresetsList[0];
  const activeLayout =
    layoutPresetsList.find((l) => l.id === draftLayoutId) || layoutPresetsList[0];
  const activeHeader =
    headerPresetsList.find((h) => h.id === draftHeaderStyle) || headerPresetsList[0];
  const activeFooter =
    footerPresetsList.find((f) => f.id === draftFooterStyle) || footerPresetsList[0];
  const activeCategory =
    categoryPresetsList.find((c) => c.id === draftCategoryStyle) || categoryPresetsList[0];

  const handleSaveAll = async () => {
    await saveAndPublish();
  };

  const previewProducts = products.slice(0, activeLayout.productGridCols === 4 ? 4 : 3);

  return (
    <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Page Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#E5E8EF]">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] font-display">
              Live Preview
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              See your store on desktop, tablet and mobile.
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-3">
            <Link
              href={`/preview?theme=${encodeURIComponent(draftThemeId)}&layout=${encodeURIComponent(draftLayoutId)}&header=${encodeURIComponent(draftHeaderStyle)}&footer=${encodeURIComponent(draftFooterStyle)}&category=${encodeURIComponent(draftCategoryStyle)}&font=${encodeURIComponent(draftFont)}&radius=${encodeURIComponent(draftRadius)}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#D4D4D4] text-[#111B3C] text-xs font-semibold transition-colors shadow-xs"
            >
              <FiExternalLink className="text-xs" />
              <span>Full Screen Canvas</span>
            </Link>

            <button
              onClick={handleSaveAll}
              disabled={isThemeLoading || isSaving}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-subtle active:scale-95 disabled:opacity-50 ${
                isSaved
                  ? "bg-[#FF6B35] text-white hover:bg-[#E85A26]"
                  : "bg-[#FF6B35] text-white ring-2 ring-offset-2 ring-[#FF6B35]"
              }`}
            >
              <FiSave className="text-sm" />
              <span>{isSaving ? "Saving..." : isSaved ? "Saved & Published" : "Save & Publish"}</span>
            </button>
          </div>
        </div>

        <ThemeErrorAlert loadError={loadError} saveError={saveError} onRetry={fetchTheme} />

        {/* Studio Canvas Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#111B3C]">Quick Switches:</span>
              <select
                value={draftThemeId}
                onChange={(e) => updateDraft({ themeId: e.target.value as ThemeId })}
                className="px-2.5 py-1.5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-lg text-xs font-semibold text-[#111B3C]"
              >
                {themePresetsList.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>

              <select
                value={draftLayoutId}
                onChange={(e) => updateDraft({ layoutId: e.target.value as LayoutId })}
                className="px-2.5 py-1.5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-lg text-xs font-semibold text-[#111B3C]"
              >
                {layoutPresetsList.map((l) => (
                  <option key={l.id} value={l.id}>{l.name.split("(")[0]}</option>
                ))}
              </select>

              <select
                value={draftCategoryStyle}
                onChange={(e) => updateDraft({ categoryStyle: e.target.value as CategoryStyle })}
                className="px-2.5 py-1.5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-lg text-xs font-semibold text-[#111B3C]"
              >
                {categoryPresetsList.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Viewport Device Switcher */}
            <div className="flex items-center gap-1 p-1 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl self-start sm:self-auto">
              <button
                onClick={() => setPreviewDevice("desktop")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  previewDevice === "desktop"
                    ? "bg-[#111B3C] text-white shadow-xs"
                    : "text-[#737B8C] hover:text-[#111B3C]"
                }`}
              >
                <FiMonitor className="text-xs" />
                <span>Desktop</span>
              </button>
              <button
                onClick={() => setPreviewDevice("tablet")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  previewDevice === "tablet"
                    ? "bg-[#111B3C] text-white shadow-xs"
                    : "text-[#737B8C] hover:text-[#111B3C]"
                }`}
              >
                <FiTablet className="text-xs" />
                <span>Tablet</span>
              </button>
              <button
                onClick={() => setPreviewDevice("mobile")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  previewDevice === "mobile"
                    ? "bg-[#111B3C] text-white shadow-xs"
                    : "text-[#737B8C] hover:text-[#111B3C]"
                }`}
              >
                <FiSmartphone className="text-xs" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          {/* Browser Window Wrapper */}
          <div className="flex justify-center bg-[#F0F0F0] p-4 sm:p-6 rounded-2xl border border-[#E5E8EF] overflow-x-auto">
            <div
              className={`bg-white rounded-2xl shadow-xl border border-[#D4D4D4] overflow-hidden transition-all duration-300 ${
                previewDevice === "desktop"
                  ? "w-full max-w-5xl"
                  : previewDevice === "tablet"
                  ? "w-[680px]"
                  : "w-[360px]"
              }`}
              style={{
                backgroundColor: activeTheme.colors.bg,
                color: activeTheme.colors.text,
                borderRadius: draftRadius,
                fontFamily:
                  draftFont === "Outfit"
                    ? "var(--font-outfit), sans-serif"
                    : draftFont === "System"
                    ? "system-ui, sans-serif"
                    : "var(--font-inter), sans-serif",
              }}
            >
              {/* Fake Chrome Address Bar */}
              <div className="bg-[#111B3C] px-4 py-2.5 flex items-center justify-between text-white text-xs border-b border-[#1E2B58]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <div className="px-4 py-0.5 rounded-md bg-[#1E2B58] text-[10px] text-[#A3A3A3] font-mono truncate max-w-[280px]">
                  {shop.slug ? `/${shop.slug}` : shop.name} (Preview)
                </div>
                <div className="text-[10px] text-[#A3A3A3] font-mono">
                  {previewDevice.toUpperCase()}
                </div>
              </div>

              {/* Dynamic Header Simulation */}
              {activeHeader.hasTopbar && (
                <div
                  className="px-4 py-1 text-[10px] flex items-center justify-between border-b"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: activeTheme.colors.border,
                    color: activeTheme.colors.subtext,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span>Welcome to {shop.name}</span>
                    <span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Sign In</span>
                    <span>Register</span>
                  </div>
                </div>
              )}

              <header
                className="px-4 py-3 border-b flex items-center justify-between gap-4"
                style={{
                  backgroundColor: activeTheme.colors.headerBg,
                  borderColor: activeTheme.colors.border,
                }}
              >
                <div className="flex items-center gap-4">
                  <span className="font-extrabold text-sm tracking-tight font-display" style={{ color: activeTheme.colors.text }}>
                    {shop.name}
                  </span>
                  {activeHeader.navStyle !== "centered" && (
                    <nav className="hidden sm:flex items-center gap-3 text-xs font-semibold" style={{ color: activeTheme.colors.subtext }}>
                      {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                    </nav>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div
                    className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full text-xs border"
                    style={{
                      borderColor: activeTheme.colors.border,
                      backgroundColor: activeTheme.colors.bg,
                      color: activeTheme.colors.subtext,
                    }}
                  >
                    <FiSearch className="text-[11px]" />
                    <span>Search products...</span>
                  </div>
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs relative"
                    style={{
                      backgroundColor: activeTheme.colors.card,
                      borderColor: activeTheme.colors.border,
                      borderWidth: 1,
                    }}
                  >
                    <FiShoppingCart style={{ color: activeTheme.colors.text }} />
                    <span
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full text-[8px] font-bold flex items-center justify-center shadow-xs"
                      style={{
                        backgroundColor: activeTheme.colors.button,
                        color: activeTheme.colors.buttonText,
                      }}
                    >
                      2
                    </span>
                  </div>
                </div>
              </header>

              {/* Dynamic Hero Section */}
              <div className="p-5 sm:p-7 border-b" style={{ borderColor: activeTheme.colors.border }}>
                <div
                  className="rounded-xl p-5 sm:p-7 relative overflow-hidden border"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: activeTheme.colors.border,
                    borderRadius: draftRadius,
                  }}
                >
                  <div className="max-w-md relative z-10">
                    <span
                      className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 shadow-2xs"
                      style={{
                        backgroundColor: activeTheme.colors.badgeBg,
                        color: activeTheme.colors.badgeText,
                      }}
                    >
                      {shop.name}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2" style={{ color: activeTheme.colors.text }}>
                      {shop.heroTitle}
                    </h2>
                    <p className="text-xs mb-4 line-clamp-2" style={{ color: activeTheme.colors.subtext }}>
                      {shop.heroSubtitle}
                    </p>
                    <button
                      className="px-4 py-2 text-xs font-semibold rounded-lg shadow-xs inline-flex items-center gap-1.5"
                      style={{
                        backgroundColor: activeTheme.colors.button,
                        color: activeTheme.colors.buttonText,
                        borderRadius: draftRadius,
                      }}
                    >
                      <span>{shop.heroButton}</span>
                      <FiArrowRight className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Category Showcase */}
              <div className="p-5 border-b" style={{ borderColor: activeTheme.colors.border }}>
                <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: activeTheme.colors.subtext }}>
                  Department Showcase ({activeCategory.name})
                </div>

                {draftCategoryStyle === "circle" && (
                  <div className="flex items-center gap-4 overflow-x-auto pb-1">
                    {(categories.length > 0 ? categories : []).slice(0, 4).map((cat) => (
                      <div key={cat.id} className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer">
                        <div
                          className="w-12 h-12 rounded-full border flex items-center justify-center shadow-xs"
                          style={{
                            backgroundColor: activeTheme.colors.card,
                            borderColor: activeTheme.colors.border,
                          }}
                        >
                          <span className="text-lg">📱</span>
                        </div>
                        <span className="text-[11px] font-bold truncate max-w-[70px]" style={{ color: activeTheme.colors.text }}>
                          {cat.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {draftCategoryStyle === "bento" && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(categories.length > 0 ? categories : []).slice(0, 4).map((cat) => (
                      <div
                        key={cat.id}
                        className="p-3 rounded-lg border flex flex-col items-center text-center shadow-2xs"
                        style={{
                          backgroundColor: activeTheme.colors.card,
                          borderColor: activeTheme.colors.border,
                          borderRadius: draftRadius,
                        }}
                      >
                        <span className="text-base mb-1">💻</span>
                        <span className="text-[11px] font-bold" style={{ color: activeTheme.colors.text }}>{cat.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {draftCategoryStyle === "pill-scroll" && (
                  <div className="flex items-center gap-2 overflow-x-auto">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold shadow-xs flex-shrink-0"
                      style={{
                        backgroundColor: activeTheme.colors.button,
                        color: activeTheme.colors.buttonText,
                      }}
                    >
                      All Products
                    </span>
                    {(categories.length > 0 ? categories : []).slice(0, 4).map((cat) => (
                      <span
                        key={cat.id}
                        className="px-3 py-1 rounded-full text-xs font-medium border flex-shrink-0"
                        style={{
                          backgroundColor: activeTheme.colors.card,
                          borderColor: activeTheme.colors.border,
                          color: activeTheme.colors.text,
                        }}
                      >
                        {cat.name}
                      </span>
                    ))}
                  </div>
                )}

                {draftCategoryStyle === "card-grid" && (
                  <div className="grid grid-cols-2 gap-3">
                    {(categories.length > 0 ? categories : []).slice(0, 2).map((cat) => (
                      <div
                        key={cat.id}
                        className="p-3 rounded-xl border flex items-center justify-between shadow-2xs"
                        style={{
                          backgroundColor: activeTheme.colors.card,
                          borderColor: activeTheme.colors.border,
                          borderRadius: draftRadius,
                        }}
                      >
                        <div>
                          <div className="text-xs font-bold" style={{ color: activeTheme.colors.text }}>{cat.name}</div>
                          <div className="text-[10px]" style={{ color: activeTheme.colors.subtext }}>Explore →</div>
                        </div>
                        <span className="text-xl">🎧</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Product Grid */}
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold" style={{ color: activeTheme.colors.text }}>Trending Products</h3>
                  <span className="text-[11px] font-semibold" style={{ color: activeTheme.colors.subtext }}>View all ({products.length})</span>
                </div>

                <div
                  className={`grid gap-3 ${
                    activeLayout.productGridCols === 4
                      ? "grid-cols-2 sm:grid-cols-4"
                      : activeLayout.productGridCols === 2
                      ? "grid-cols-2"
                      : "grid-cols-1 sm:grid-cols-3"
                  }`}
                >
                  {previewProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-3 border rounded-xl flex flex-col justify-between shadow-2xs"
                      style={{
                        backgroundColor: activeTheme.colors.card,
                        borderColor: activeTheme.colors.border,
                        borderRadius: draftRadius,
                      }}
                    >
                      <div className="relative w-full h-24 rounded-lg overflow-hidden mb-2 bg-[#F5F5F5]">
                        <Image
                          src={
                            product.mainImage
                              ? product.mainImage.startsWith("/") || product.mainImage.startsWith("http")
                                ? product.mainImage
                                : `/${product.mainImage}`
                              : "/product_placeholder.jpg"
                          }
                          alt={product.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: activeTheme.colors.subtext }}>
                          {product.categoryName || "Product"}
                        </div>
                        <h4 className="text-xs font-bold truncate mt-0.5" style={{ color: activeTheme.colors.text }}>
                          {product.title}
                        </h4>
                        <div className="text-xs font-extrabold mt-1" style={{ color: activeTheme.colors.text }}>
                          {formatPrice(product.price)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Footer Simulation */}
              <footer
                className="p-5 border-t text-xs"
                style={{
                  backgroundColor: activeTheme.colors.card,
                  borderColor: activeTheme.colors.border,
                }}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]" style={{ color: activeTheme.colors.subtext }}>
                  <div>© {new Date().getFullYear()} {shop.name}. All rights reserved.</div>
                  <div className="flex items-center gap-3">
                    <span>Privacy</span>
                    <span>Terms</span>
                    <span>{shop.nav[0]}</span>
                  </div>
                </div>
              </footer>
            </div>
          </div>

          {/* Previous Jump Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EF] flex items-center justify-between">
            <Link
              href="/admin/theme/typography"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E8EF] text-xs font-semibold text-[#111B3C] hover:bg-[#F5F5F5] transition-colors"
            >
              <FiArrowLeft className="text-xs" />
              <span>Prev: Typography &amp; Radius</span>
            </Link>
            <Link
              href="/admin/theme"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-semibold hover:bg-[#E85A26] transition-colors"
            >
              <span>Back to Customizer Hub</span>
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemePreviewStudioPage;
