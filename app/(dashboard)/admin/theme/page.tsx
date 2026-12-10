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
import {
  ThemeId,
  LayoutId,
  HeaderStyle,
  FooterStyle,
  CategoryStyle,
  FontFamily,
  BorderRadius,
} from "@/lib/themeApi";
import apiClient from "@/lib/api";
import { useStorePreview } from "@/hooks/useStorePreview";
import {
  FiCheck,
  FiSliders,
  FiSun,
  FiMoon,
  FiLayout,
  FiSmartphone,
  FiMonitor,
  FiTablet,
  FiRotateCcw,
  FiSave,
  FiShoppingCart,
  FiHeart,
  FiSearch,
  FiArrowRight,
  FiTruck,
  FiStar,
  FiExternalLink,
  FiCreditCard,
  FiCompass,
  FiGlobe,
  FiGrid,
} from "react-icons/fi";
import { MdPalette } from "react-icons/md";
import toast from "react-hot-toast";

const ThemeSelectPage = () => {
  const {
    storeSlug,
    draftConfig,
    configured,
    published,
    isLoading: isThemeLoading,
    isSaving,
    isDirty,
    loadError,
    saveError,
    fetchTheme,
    updateDraft,
    saveAndPublish,
    resetDraftToDefaults,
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

  const handleSaveTheme = async () => {
    await saveAndPublish();
  };

  const handleReset = () => {
    resetDraftToDefaults();
  };

  // Preview products slice
  const previewProducts = products.slice(0, activeLayout.productGridCols === 4 ? 4 : 3);

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Page Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] font-display">
              Theme, Headers &amp; Footers Customizer
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Choose colors, layout, header and footer for your store.
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${published ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
              {isThemeLoading ? "Loading..." : published ? "Published" : configured ? "Configured" : "Default (Unpublished)"}
            </span>
            {storeSlug && (
              <Link
                href={`/${storeSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#E5E8EF] text-[#111B3C] text-xs font-semibold transition-colors shadow-xs"
              >
                <FiExternalLink className="text-xs" />
                <span>View Live Store</span>
              </Link>
            )}
            <button
              onClick={handleReset}
              disabled={isThemeLoading || isSaving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#D4D4D4] text-[#111B3C] text-xs font-semibold transition-colors shadow-xs disabled:opacity-50"
              title="Reset to default theme"
            >
              <FiRotateCcw className="text-xs" />
              <span>Reset Defaults</span>
            </button>

            <button
              onClick={handleSaveTheme}
              disabled={isThemeLoading || isSaving}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-subtle active:scale-95 disabled:opacity-50 ${isSaved
                  ? "bg-[#FF6B35] text-white hover:bg-[#E85A26]"
                  : "bg-[#FF6B35] text-white ring-2 ring-offset-2 ring-[#FF6B35]"
                }`}
            >
              <FiSave className="text-sm" />
              <span>{isSaving ? "Saving..." : isSaved ? "Saved & Published" : "Save & Publish"}</span>
            </button>
          </div>
        </div>

        {(loadError || saveError) && (
          <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center justify-between gap-3">
            <span>{loadError || saveError}</span>
            {loadError && (
              <button onClick={fetchTheme} className="px-3 py-1.5 rounded-lg bg-white border border-red-200 font-bold hover:bg-red-100">
                Retry
              </button>
            )}
          </div>
        )}

        {/* Status Alert Banner */}
        {!isSaved && (
          <div className="mb-6 p-4 rounded-xl bg-white border border-[#111B3C] shadow-xs flex items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#111B3C] animate-ping" />
              <div>
                <p className="text-xs font-bold text-[#111B3C]">
                  Unsaved Theme &amp; Layout Changes
                </p>
                <p className="text-[11px] text-[#737B8C]">
                  Previewing <strong>{activeTheme.name}</strong> • Layout: <strong>{activeLayout.name.split("(")[0]}</strong> • Header: <strong>{activeHeader.name}</strong> • Footer: <strong>{activeFooter.name}</strong>.
                </p>
              </div>
            </div>
            <button
              onClick={handleSaveTheme}
              className="px-3.5 py-1.5 bg-[#FF6B35] text-white rounded-lg text-xs font-semibold hover:bg-[#E85A26] transition-colors flex-shrink-0"
            >
              Save Now
            </button>
          </div>
        )}

        <div className="space-y-8">
          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 1: THEME COLOR PALETTES */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-colors" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiSliders className="text-[#111B3C]" />
                  <span>1. Color Palette &amp; Visual Mode</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Pick a color palette for your store.
                </p>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
                <span>Selected: <strong>{activeTheme.name}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {themePresetsList.map((theme) => {
                const isSelected = draftThemeId === theme.id;
                return (
                  <div
                    key={theme.id}
                    onClick={() => updateDraft({ themeId: theme.id as ThemeId })}
                    className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${isSelected
                        ? "bg-white border-[#FF6B35] ring-2 ring-[#FF6B35] ring-offset-1 shadow-sm"
                        : "bg-[#F6F8FC] border-[#E5E8EF] hover:border-[#A3A3A3] hover:bg-white"
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          {theme.colors.mode === "dark" ? (
                            <FiMoon className="text-xs text-[#111B3C]" />
                          ) : (
                            <FiSun className="text-xs text-[#737B8C]" />
                          )}
                          <h3 className="text-xs sm:text-sm font-bold text-[#111B3C]">{theme.name}</h3>
                        </div>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#111B3C] text-white shadow-xs">
                            <FiCheck className="text-[10px]" /> Selected
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#737B8C] mb-4 leading-relaxed">
                        {theme.tagline}
                      </p>

                      {/* Swatch Strip */}
                      <div
                        className="rounded-xl p-3 border mb-3 flex items-center justify-between shadow-2xs"
                        style={{
                          backgroundColor: theme.colors.bg,
                          borderColor: theme.colors.border,
                        }}
                      >
                        <div
                          className="px-3 py-1.5 rounded-lg border text-[10px] font-bold"
                          style={{
                            backgroundColor: theme.colors.card,
                            color: theme.colors.text,
                            borderColor: theme.colors.border,
                          }}
                        >
                          Sample Card
                        </div>
                        <div
                          className="px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-xs"
                          style={{
                            backgroundColor: theme.colors.button,
                            color: theme.colors.buttonText,
                          }}
                        >
                          Button CTA
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E5E8EF] flex items-center justify-between text-[11px] text-[#737B8C]">
                      <span>{theme.colors.mode.toUpperCase()} MODE</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 rounded-full border border-[#D4D4D4] shadow-2xs" style={{ backgroundColor: theme.colors.bg }} title="Background" />
                        <span className="w-3.5 h-3.5 rounded-full border border-[#D4D4D4] shadow-2xs" style={{ backgroundColor: theme.colors.card }} title="Card Surface" />
                        <span className="w-3.5 h-3.5 rounded-full shadow-2xs" style={{ backgroundColor: theme.colors.button }} title="Primary Button" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 2: STOREFRONT LAYOUT SELECTION */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-layouts" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiLayout className="text-[#111B3C]" />
                  <span>2. Storefront Layout Structure</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Choose how your home page is laid out.
                </p>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
                <span>Selected: <strong>{activeLayout.name.split("(")[0]}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {layoutPresetsList.map((layout) => {
                const isSelected = draftLayoutId === layout.id;
                return (
                  <div
                    key={layout.id}
                    onClick={() => updateDraft({ layoutId: layout.id as LayoutId })}
                    className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${isSelected
                        ? "bg-white border-[#FF6B35] ring-2 ring-[#FF6B35] ring-offset-1 shadow-sm"
                        : "bg-[#F6F8FC] border-[#E5E8EF] hover:border-[#A3A3A3] hover:bg-white"
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-bold text-[#111B3C]">
                          {layout.name.split("(")[0]}
                        </h3>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#111B3C] text-white shadow-xs">
                            <FiCheck className="text-[10px]" /> Selected
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#737B8C] mb-4 leading-relaxed">
                        {layout.description}
                      </p>
                    </div>

                    <div className="text-[11px] text-[#737B8C] flex items-center justify-between pt-3 border-t border-[#E5E8EF] font-medium">
                      <span>Grid: {layout.productGridCols} Columns</span>
                      <span className="capitalize">{layout.categoryStyle} Categories</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 3: CUSTOM HEADER SELECTION */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-headers" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiCompass className="text-[#111B3C]" />
                  <span>3. Custom Header Navigation Style</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Customize the storefront header hierarchy, search placement, and category navigation.
                </p>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
                <span>Selected: <strong>{activeHeader.name}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {headerPresetsList.map((hdr) => {
                const isSelected = draftHeaderStyle === hdr.id;
                return (
                  <div
                    key={hdr.id}
                    onClick={() => updateDraft({ headerStyle: hdr.id as HeaderStyle })}
                    className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${isSelected
                        ? "bg-white border-[#FF6B35] ring-2 ring-[#FF6B35] ring-offset-1 shadow-sm"
                        : "bg-[#F6F8FC] border-[#E5E8EF] hover:border-[#A3A3A3] hover:bg-white"
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-bold text-[#111B3C]">{hdr.name}</h3>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#111B3C] text-white shadow-xs">
                            <FiCheck className="text-[10px]" /> Selected
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#737B8C] mb-3 leading-relaxed">
                        {hdr.tagline}
                      </p>

                      {/* Header Visual Diagram */}
                      <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl space-y-1.5 mb-3 shadow-2xs">
                        {hdr.id === "standard-modern" && (
                          <>
                            <div className="h-4 bg-[#F5F5F5] border border-[#E5E8EF] rounded text-[7px] text-[#737B8C] flex items-center justify-between px-2 font-mono">
                              <span>Welcome</span>
                              <span>Sign In • Register</span>
                            </div>
                            <div className="h-6 bg-white border border-[#111B3C] rounded text-[8px] flex items-center justify-between px-2 font-bold">
                              <span>Logo</span>
                              <span className="bg-[#F6F8FC] border px-2 py-0.5 rounded text-[7px] text-[#737B8C]">Live Search</span>
                              <span>Cart (3)</span>
                            </div>
                            <div className="h-4 bg-[#111B3C] text-white rounded text-[7px] flex items-center justify-center gap-2 font-mono">
                              {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                            </div>
                          </>
                        )}

                        {hdr.id === "minimal-floating" && (
                          <>
                            <div className="h-8 bg-white border border-[#111B3C] rounded-xl shadow-xs flex items-center justify-between px-3 text-[8px] font-bold">
                              <span>{shop.name}</span>
                              <div className="flex gap-1.5 text-[7px] text-[#737B8C]">
                                {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                              </div>
                              <span className="bg-[#111B3C] text-white px-1.5 py-0.5 rounded text-[7px]">Cart</span>
                            </div>
                          </>
                        )}

                        {hdr.id === "centered-luxury" && (
                          <>
                            <div className="h-3.5 bg-[#111B3C] text-white rounded text-[7px] flex items-center justify-center font-bold tracking-widest">
                              WELCOME OFFER
                            </div>
                            <div className="h-8 bg-white border border-[#E5E8EF] rounded flex items-center justify-between px-2 text-[8px]">
                              <span className="text-[7px] text-[#737B8C]">Shop • New</span>
                              <span className="font-extrabold tracking-widest uppercase">{shop.name}</span>
                              <span className="text-[7px] font-bold">Search • Cart</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-[#737B8C] flex items-center justify-between pt-3 border-t border-[#E5E8EF] font-medium">
                      <span>Topbar: {hdr.hasTopbar ? "Active Topbar" : "Single Tier"}</span>
                      <span className="capitalize">{hdr.navStyle} Layout</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 4: CUSTOM FOOTER SELECTION */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-footers" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiGlobe className="text-[#111B3C]" />
                  <span>4. Footer Style</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Choose a footer style.
                </p>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
                <span>Selected: <strong>{activeFooter.name}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {footerPresetsList.map((ftr) => {
                const isSelected = draftFooterStyle === ftr.id;
                return (
                  <div
                    key={ftr.id}
                    onClick={() => updateDraft({ footerStyle: ftr.id as FooterStyle })}
                    className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${isSelected
                        ? "bg-white border-[#FF6B35] ring-2 ring-[#FF6B35] ring-offset-1 shadow-sm"
                        : "bg-[#F6F8FC] border-[#E5E8EF] hover:border-[#A3A3A3] hover:bg-white"
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-bold text-[#111B3C]">{ftr.name}</h3>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#111B3C] text-white shadow-xs">
                            <FiCheck className="text-[10px]" /> Selected
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#737B8C] mb-3 leading-relaxed">
                        {ftr.tagline}
                      </p>

                      {/* Footer Visual Diagram */}
                      <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl space-y-1.5 mb-3 shadow-2xs">
                        {ftr.id === "multi-column-detailed" && (
                          <>
                            <div className="grid grid-cols-4 gap-1">
                              <div className="h-8 bg-[#F6F8FC] border rounded text-[6px] p-1 font-bold">Brand &amp; Contact</div>
                              <div className="h-8 bg-[#F6F8FC] border rounded text-[6px] p-1">Shop Links</div>
                              <div className="h-8 bg-[#F6F8FC] border rounded text-[6px] p-1">Support</div>
                              <div className="h-8 bg-[#F6F8FC] border rounded text-[6px] p-1">Legal</div>
                            </div>
                            <div className="h-3.5 bg-[#111B3C] text-white rounded text-[6px] flex items-center justify-between px-2 font-mono">
                              <span>© {new Date().getFullYear()}</span>
                              <span>Visa • MC • PayPal</span>
                            </div>
                          </>
                        )}

                        {ftr.id === "minimal-clean" && (
                          <>
                            <div className="h-6 bg-[#F6F8FC] border rounded flex items-center justify-between px-2 text-[7px] font-bold">
                              <span>{shop.name}</span>
                              <div className="flex gap-1 text-[6px] text-[#737B8C]">
                                <span>Shop</span><span>About</span><span>{shop.nav[0]}</span>
                              </div>
                            </div>
                            <div className="h-3.5 bg-[#F0F0F0] border rounded text-[6px] flex items-center justify-between px-2 font-mono text-[#737B8C]">
                              <span>Clean Minimal Footer</span>
                              <span>SSL 256-bit</span>
                            </div>
                          </>
                        )}

                        {ftr.id === "centered-newsletter" && (
                          <>
                            <div className="h-8 bg-[#111B3C] text-white rounded p-1.5 flex flex-col items-center justify-center text-center">
                              <span className="text-[7px] font-bold">Join Our List</span>
                              <span className="text-[5px] text-[#A3A3A3]">Newsletter Drop Form</span>
                            </div>
                            <div className="h-4 bg-[#F6F8FC] border rounded flex items-center justify-center gap-2 text-[6px] font-bold">
                              <span>Home</span><span>Shop</span><span>{shop.nav[0]}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-[#737B8C] flex items-center justify-between pt-3 border-t border-[#E5E8EF] font-medium">
                      <span>{ftr.columns} Column Layout</span>
                      <span>Newsletter: {ftr.showNewsletterCard ? "Featured" : "Standard"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 5: CATEGORY SHOWCASE PRESETS */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-categories" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiGrid className="text-[#111B3C]" />
                  <span>5. Custom Category Showcase Layout</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Select how product categories are highlighted across the storefront (Circle, Bento, Pill Tabs, or Luxury Cards).
                </p>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
                <span>Selected: <strong>{activeCategory.name}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categoryPresetsList.map((catPreset) => {
                const isSelected = draftCategoryStyle === catPreset.id;
                return (
                  <div
                    key={catPreset.id}
                    onClick={() => updateDraft({ categoryStyle: catPreset.id as CategoryStyle })}
                    className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${isSelected
                        ? "bg-white border-[#FF6B35] ring-2 ring-[#FF6B35] ring-offset-1 shadow-sm"
                        : "bg-[#F6F8FC] border-[#E5E8EF] hover:border-[#A3A3A3] hover:bg-white"
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-bold text-[#111B3C]">{catPreset.name}</h3>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#111B3C] text-white shadow-xs">
                            <FiCheck className="text-[10px]" /> Selected
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#737B8C] mb-3 leading-relaxed">
                        {catPreset.tagline}
                      </p>

                      {/* Category Visual Diagram */}
                      <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl space-y-2 mb-3 shadow-2xs">
                        {catPreset.id === "circle" && (
                          <div className="flex items-center justify-center gap-3 py-1">
                            <div className="flex flex-col items-center gap-1">
                              <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#111B3C] flex items-center justify-center text-[7px] font-bold">📱</div>
                              <span className="text-[6px] font-bold">{shop.nav[0]}</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center text-[7px] font-bold">💻</div>
                              <span className="text-[6px]">{shop.nav[0]}</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center text-[7px] font-bold">🎧</div>
                              <span className="text-[6px]">{shop.nav[0]}</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center text-[7px] font-bold">📷</div>
                              <span className="text-[6px]">{shop.nav[0]}</span>
                            </div>
                          </div>
                        )}

                        {catPreset.id === "bento" && (
                          <div className="grid grid-cols-3 gap-1.5 py-1">
                            <div className="p-1.5 bg-[#F5F5F5] border rounded flex flex-col items-center text-center">
                              <span className="text-[8px]">📱</span>
                              <span className="text-[6px] font-bold">{shop.nav[0]}</span>
                            </div>
                            <div className="p-1.5 bg-[#F5F5F5] border rounded flex flex-col items-center text-center">
                              <span className="text-[8px]">💻</span>
                              <span className="text-[6px] font-bold">{shop.nav[0]}</span>
                            </div>
                            <div className="p-1.5 bg-[#F5F5F5] border rounded flex flex-col items-center text-center">
                              <span className="text-[8px]">🎧</span>
                              <span className="text-[6px] font-bold">{shop.nav[0]}</span>
                            </div>
                          </div>
                        )}

                        {catPreset.id === "pill-scroll" && (
                          <div className="flex items-center justify-center gap-1.5 py-1">
                            <span className="px-2 py-0.5 rounded-full bg-[#111B3C] text-white text-[7px] font-bold">All</span>
                            {shop.nav.map((label) => (<span key={label} className="px-2 py-0.5 rounded-full bg-[#F5F5F5] border text-[7px]">{label}</span>))}
                          </div>
                        )}

                        {catPreset.id === "card-grid" && (
                          <div className="grid grid-cols-2 gap-2 py-1">
                            <div className="p-1.5 bg-[#F5F5F5] border rounded flex items-center justify-between">
                              <span className="text-[6px] font-bold">{shop.nav[0]}</span>
                              <span className="text-[8px]">📱</span>
                            </div>
                            <div className="p-1.5 bg-[#F5F5F5] border rounded flex items-center justify-between">
                              <span className="text-[6px] font-bold">{shop.nav[0]}</span>
                              <span className="text-[8px]">💻</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-[#737B8C] flex items-center justify-between pt-3 border-t border-[#E5E8EF] font-medium">
                      <span>Type: {catPreset.id}</span>
                      <span>Live Canvas Active</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 6: TYPOGRAPHY & RADIUS CONTROLS */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-typography" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiSliders className="text-[#111B3C]" />
                  <span>6. Typography & Corners</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Fine-tune the storefront typography font family and button/card corner radius curvature.
                </p>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
                <span>Active: <strong>{draftFont}</strong> • <strong>{draftRadius}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-2">
                  Storefront Font Family
                </label>
                <select
                  value={draftFont}
                  onChange={(e) => updateDraft({ fontFamily: e.target.value as FontFamily })}
                  className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl text-xs sm:text-sm text-[#111B3C] font-semibold focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-colors"
                >
                  <option value="Inter">Inter (Default Clean Neutral Sans)</option>
                  <option value="Outfit">Outfit (Geometric Modern Tech)</option>
                  <option value="System">System Native Sans</option>
                </select>
                <p className="text-[11px] text-[#737B8C] mt-1.5">
                  Applied across headings, body typography, and product labels.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-2">
                  UI Corner Radius Curvature
                </label>
                <select
                  value={draftRadius}
                  onChange={(e) => updateDraft({ borderRadius: e.target.value as BorderRadius })}
                  className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#D4D4D4] rounded-xl text-xs sm:text-sm text-[#111B3C] font-semibold focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-colors"
                >
                  <option value="12px">12px (Modern Standard Rounded)</option>
                  <option value="8px">8px (Subtle Rounded)</option>
                  <option value="16px">16px (Curved Smooth)</option>
                  <option value="4px">4px (Sharp Minimalist)</option>
                </select>
                <p className="text-[11px] text-[#737B8C] mt-1.5">
                  Configures cards, inputs, badges, and button shapes.
                </p>
              </div>

              <div className="p-4 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl flex flex-col justify-between">
                <span className="text-[11px] font-bold text-[#111B3C] uppercase tracking-wider">
                  Live Shape &amp; Font Chip
                </span>
                <div
                  className="p-3 bg-white border border-[#111B3C] flex items-center justify-between shadow-2xs mt-2"
                  style={{
                    borderRadius: draftRadius,
                    fontFamily:
                      draftFont === "Outfit"
                        ? "var(--font-outfit), sans-serif"
                        : draftFont === "System"
                          ? "system-ui, sans-serif"
                          : "var(--font-inter), sans-serif",
                  }}
                >
                  <span className="text-xs font-bold text-[#111B3C]">{draftFont} Font</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#111B3C] text-white font-mono">{draftRadius}</span>
                </div>
              </div>
            </div>
          </section>

          {/* ────────────────────────────────────────────────────────── */}
          {/* CARD 7: LIVE STOREFRONT PREVIEW CANVAS */}
          {/* ────────────────────────────────────────────────────────── */}
          <section id="section-preview" className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs hover:shadow-subtle transition-all duration-200 scroll-mt-6">
            {/* Canvas Controls Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
              <div>
                <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                  <FiMonitor className="text-[#111B3C]" />
                  <span>7. Preview</span>
                </h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Preview of your store with the selected options.
                </p>
              </div>

              {/* Viewport Device Switcher & New Tab Button */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1 p-1 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl">
                  <button
                    onClick={() => setPreviewDevice("desktop")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${previewDevice === "desktop"
                        ? "bg-[#111B3C] text-white shadow-xs"
                        : "text-[#737B8C] hover:text-[#111B3C]"
                      }`}
                  >
                    <FiMonitor className="text-xs" />
                    <span>Desktop</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice("tablet")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${previewDevice === "tablet"
                        ? "bg-[#111B3C] text-white shadow-xs"
                        : "text-[#737B8C] hover:text-[#111B3C]"
                      }`}
                  >
                    <FiTablet className="text-xs" />
                    <span>Tablet</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice("mobile")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${previewDevice === "mobile"
                        ? "bg-[#111B3C] text-white shadow-xs"
                        : "text-[#737B8C] hover:text-[#111B3C]"
                      }`}
                  >
                    <FiSmartphone className="text-xs" />
                    <span>Mobile</span>
                  </button>
                </div>

                {/* Open In New Tab Button */}
                <Link
                  href={`/preview?theme=${draftThemeId}&layout=${draftLayoutId}&header=${draftHeaderStyle}&footer=${draftFooterStyle}&font=${draftFont}&radius=${draftRadius}`}
                  target="_blank"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#111B3C] text-[#111B3C] text-xs font-bold transition-all shadow-xs"
                >
                  <FiExternalLink className="text-xs" />
                  <span>Open in New Tab ↗</span>
                </Link>
              </div>
            </div>

            {/* LIVE PREVIEW CONTAINER */}
            <div className="flex justify-center bg-[#F5F5F5] p-3 sm:p-6 rounded-2xl border border-[#E5E8EF] overflow-hidden">
              <div
                className={`transition-all duration-300 shadow-xl overflow-hidden border ${previewDevice === "desktop"
                    ? "w-full"
                    : previewDevice === "tablet"
                      ? "w-[768px]"
                      : "w-[380px]"
                  }`}
                style={{
                  backgroundColor: activeTheme.colors.bg,
                  borderColor: activeTheme.colors.border,
                  borderRadius: draftRadius,
                  fontFamily: draftFont === "Outfit" ? "var(--font-outfit), sans-serif" : "inherit",
                }}
              >
                {/* ─────────────────────────────────────────────────── */}
                {/* 1. DYNAMIC LIVE HEADER PREVIEW */}
                {/* ─────────────────────────────────────────────────── */}
                {draftHeaderStyle === "standard-modern" && (
                  <div>
                    {/* Header Top */}
                    <div
                      className="px-4 py-2 border-b text-[11px] flex items-center justify-between"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                        color: activeTheme.colors.subtext,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <FiTruck className="text-xs" style={{ color: activeTheme.colors.text }} />
                        <span style={{ color: activeTheme.colors.text }}>Welcome to <strong>{shop.name}</strong></span>
                      </div>
                      <div className="flex items-center gap-3">
                      </div>
                    </div>

                    {/* Main Header Bar */}
                    <div
                      className="px-5 py-3.5 border-b flex items-center justify-between"
                      style={{
                        backgroundColor: activeTheme.colors.headerBg,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <span className="text-base font-black tracking-tight" style={{ color: activeTheme.colors.text }}>
                        {shop.name}
                      </span>

                      <div className="hidden sm:flex items-center flex-1 max-w-xs mx-4">
                        <div
                          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs"
                          style={{
                            backgroundColor: activeTheme.colors.card,
                            borderColor: activeTheme.colors.border,
                            color: activeTheme.colors.subtext,
                          }}
                        >
                          <FiSearch className="text-xs" />
                          <span>Search products...</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3" style={{ color: activeTheme.colors.text }}>
                        <FiHeart className="text-sm" />
                        <div className="relative">
                          <FiShoppingCart className="text-sm" />
                          <span
                            className="absolute -top-1.5 -right-2 text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold"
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

                    {/* Category Strip */}
                    <div
                      className="px-5 py-2 border-b flex items-center gap-3 text-xs"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                        color: activeTheme.colors.text,
                      }}
                    >
                      {shop.nav.map((label) => (<span key={label} className="font-medium" style={{ color: activeTheme.colors.subtext }}>{label}</span>))}
                    </div>
                  </div>
                )}

                {draftHeaderStyle === "minimal-floating" && (
                  <div className="p-3">
                    <div
                      className="px-4 py-2.5 border rounded-xl flex items-center justify-between shadow-xs"
                      style={{
                        backgroundColor: activeTheme.colors.card,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <span className="text-sm font-black" style={{ color: activeTheme.colors.text }}>
                        {shop.name}
                      </span>

                      <div className="hidden sm:flex items-center gap-2.5 text-xs font-semibold" style={{ color: activeTheme.colors.text }}>
                        {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                      </div>

                      <div className="flex items-center gap-2.5" style={{ color: activeTheme.colors.text }}>
                        <FiSearch className="text-xs" />
                        <FiShoppingCart className="text-xs" />
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold"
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

                {draftHeaderStyle === "centered-luxury" && (
                  <div>
                    <div
                      className="py-1 px-4 text-[9px] text-center font-bold uppercase tracking-widest border-b"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                        color: activeTheme.colors.text,
                      }}
                    >
                      Welcome to {shop.name}
                    </div>
                    <div
                      className="px-5 py-3 border-b flex items-center justify-between"
                      style={{
                        backgroundColor: activeTheme.colors.headerBg,
                        borderColor: activeTheme.colors.border,
                      }}
                    >
                      <div className="text-[11px] font-semibold flex gap-2" style={{ color: activeTheme.colors.text }}>
                        {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                      </div>
                      <span className="text-sm font-black tracking-widest uppercase" style={{ color: activeTheme.colors.text }}>
                        {shop.name}
                      </span>
                      <div className="flex items-center gap-2" style={{ color: activeTheme.colors.text }}>
                        <FiSearch className="text-xs" />
                        <FiShoppingCart className="text-xs" />
                      </div>
                    </div>
                  </div>
                )}

                {/* ─────────────────────────────────────────────────── */}
                {/* 2. DYNAMIC LIVE HERO PREVIEW */}
                {/* ─────────────────────────────────────────────────── */}
                {activeLayout.heroStyle === "slider" && (
                  <div className="p-4 sm:p-6">
                    <div
                      className="p-6 sm:p-8 rounded-2xl border text-center flex flex-col items-center justify-center relative overflow-hidden"
                      style={{
                        backgroundColor: activeTheme.colors.card,
                        borderColor: activeTheme.colors.border,
                        borderRadius: draftRadius,
                      }}
                    >
                      <span
                        className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2"
                        style={{
                          backgroundColor: activeTheme.colors.badgeBg,
                          color: activeTheme.colors.badgeText,
                        }}
                      >
                        {shop.name}
                      </span>
                      <h2
                        className="text-xl sm:text-2xl font-extrabold tracking-tight max-w-md"
                        style={{ color: activeTheme.colors.text }}
                      >
                        {shop.heroTitle}
                      </h2>
                      <button
                        className="mt-4 px-5 py-2 text-xs font-bold rounded-xl shadow-xs"
                        style={{
                          backgroundColor: activeTheme.colors.button,
                          color: activeTheme.colors.buttonText,
                          borderRadius: draftRadius,
                        }}
                      >
                        {shop.heroButton} →
                      </button>
                    </div>
                  </div>
                )}

                {activeLayout.heroStyle === "split" && (
                  <div className="p-4 sm:p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div
                        className="p-5 rounded-2xl border flex flex-col justify-between"
                        style={{
                          backgroundColor: activeTheme.colors.card,
                          borderColor: activeTheme.colors.border,
                          borderRadius: draftRadius,
                        }}
                      >
                        <div>
                          <span
                            className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider mb-2"
                            style={{
                              backgroundColor: activeTheme.colors.badgeBg,
                              color: activeTheme.colors.badgeText,
                            }}
                          >
                            Featured
                          </span>
                          <h3 className="text-base font-bold" style={{ color: activeTheme.colors.text }}>
                            {shop.highlights[0]}
                          </h3>
                        </div>
                        <button
                          className="mt-4 self-start px-3.5 py-1.5 text-xs font-bold rounded-lg shadow-xs"
                          style={{
                            backgroundColor: activeTheme.colors.button,
                            color: activeTheme.colors.buttonText,
                            borderRadius: draftRadius,
                          }}
                        >
                          Shop Now
                        </button>
                      </div>

                      <div
                        className="p-5 rounded-2xl border flex flex-col justify-between"
                        style={{
                          backgroundColor: activeTheme.colors.card,
                          borderColor: activeTheme.colors.border,
                          borderRadius: draftRadius,
                        }}
                      >
                        <div>
                          <span
                            className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider mb-2"
                            style={{
                              backgroundColor: activeTheme.colors.badgeBg,
                              color: activeTheme.colors.badgeText,
                            }}
                          >
                            Popular
                          </span>
                          <h3 className="text-base font-bold" style={{ color: activeTheme.colors.text }}>
                            {shop.highlights[1]}
                          </h3>
                        </div>
                        <button
                          className="mt-4 self-start px-3.5 py-1.5 text-xs font-bold rounded-lg shadow-xs"
                          style={{
                            backgroundColor: activeTheme.colors.button,
                            color: activeTheme.colors.buttonText,
                            borderRadius: draftRadius,
                          }}
                        >
                          Shop Now
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeLayout.heroStyle === "minimal-banner" && (
                  <div
                    className="p-5 border-b flex items-center justify-between"
                    style={{
                      backgroundColor: activeTheme.colors.card,
                      borderColor: activeTheme.colors.border,
                    }}
                  >
                    <div>
                      <h2 className="text-base font-bold" style={{ color: activeTheme.colors.text }}>
                        {shop.name} Collection
                      </h2>
                      <p className="text-[11px]" style={{ color: activeTheme.colors.subtext }}>
                        {shop.heroSubtitle}
                      </p>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-[11px] font-semibold"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        color: activeTheme.colors.text,
                        border: `1px solid ${activeTheme.colors.border}`,
                      }}
                    >
                      {shop.products.length} Items
                    </span>
                  </div>
                )}

                {/* ─────────────────────────────────────────────────── */}
                {/* 3. DYNAMIC CATEGORIES PREVIEW */}
                {/* ─────────────────────────────────────────────────── */}
                <div className="px-4 sm:px-6 py-3 border-b" style={{ borderColor: activeTheme.colors.border }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: activeTheme.colors.text }}>
                      Shop By Category ({draftCategoryStyle})
                    </span>
                    <span className="text-[10px] font-semibold" style={{ color: activeTheme.colors.subtext }}>
                      View All →
                    </span>
                  </div>

                  {draftCategoryStyle === "circle" && (
                    <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                      {(categories.length > 0 ? categories : []).map((c) => (
                        <div key={c.id} className="flex flex-col items-center flex-shrink-0">
                          <div
                            className="w-12 h-12 rounded-full border flex items-center justify-center p-2"
                            style={{
                              backgroundColor: activeTheme.colors.card,
                              borderColor: activeTheme.colors.border,
                            }}
                          >
                            <span className="text-base">📁</span>
                          </div>
                          <span className="text-[9px] font-bold mt-1 capitalize" style={{ color: activeTheme.colors.text }}>
                            {c.name?.replace("-", " ") || "Category"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {draftCategoryStyle === "bento" && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {(categories.length > 0 ? categories : []).map((c) => (
                        <div
                          key={c.id}
                          className="p-2 border rounded-xl flex flex-col items-center text-center"
                          style={{
                            backgroundColor: activeTheme.colors.card,
                            borderColor: activeTheme.colors.border,
                            borderRadius: draftRadius,
                          }}
                        >
                          <span className="text-base mb-1">💻</span>
                          <span className="text-[9px] font-bold capitalize truncate w-full" style={{ color: activeTheme.colors.text }}>
                            {c.name?.replace("-", " ") || "Category"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {draftCategoryStyle === "pill-scroll" && (
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                      <span
                        className="px-3 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border"
                        style={{
                          backgroundColor: activeTheme.colors.button,
                          color: activeTheme.colors.buttonText,
                          borderColor: activeTheme.colors.border,
                          borderRadius: draftRadius,
                        }}
                      >
                        All Items
                      </span>
                      {(categories.length > 0 ? categories : []).map((c) => (
                        <span
                          key={c.id}
                          className="px-3 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border"
                          style={{
                            backgroundColor: activeTheme.colors.card,
                            color: activeTheme.colors.text,
                            borderColor: activeTheme.colors.border,
                            borderRadius: draftRadius,
                          }}
                        >
                          {c.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {draftCategoryStyle === "card-grid" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(categories.length > 0 ? categories : []).slice(0, 3).map((c) => (
                        <div
                          key={c.id}
                          className="p-2.5 border rounded-xl flex items-center justify-between"
                          style={{
                            backgroundColor: activeTheme.colors.card,
                            borderColor: activeTheme.colors.border,
                            borderRadius: draftRadius,
                          }}
                        >
                          <div>
                            <span className="text-[9px] font-bold capitalize block" style={{ color: activeTheme.colors.text }}>
                              {c.name?.replace("-", " ") || "Category"}
                            </span>
                            <span className="text-[8px]" style={{ color: activeTheme.colors.subtext }}>
                              Explore →
                            </span>
                          </div>
                          <span className="text-base">📦</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ─────────────────────────────────────────────────── */}
                {/* 4. DYNAMIC PRODUCTS PREVIEW */}
                {/* ─────────────────────────────────────────────────── */}
                <div className="p-4 sm:p-6">
                  {previewProducts.length === 0 ? (
                    <div className="text-center py-6 border border-dashed rounded-xl" style={{ borderColor: activeTheme.colors.border }}>
                      <p className="text-xs font-semibold" style={{ color: activeTheme.colors.subtext }}>No products found to preview</p>
                    </div>
                  ) : (
                    <div
                      className={`grid gap-3 ${activeLayout.productGridCols === 4
                          ? "grid-cols-2 sm:grid-cols-4"
                          : "grid-cols-1 sm:grid-cols-3"
                        }`}
                    >
                      {previewProducts.map((p: any) => {
                        const img = p.mainImage || (Array.isArray(p.images) ? p.images[0] : p.image) || "/placeholder.png";
                        const price = p.price ?? p.productPrice ?? p.regularPrice ?? 0;
                        const title = p.title || p.productName || p.name || "Untitled Product";
                        return (
                          <div
                            key={p.id || p.productId || Math.random()}
                            className="border p-3 flex flex-col justify-between shadow-xs"
                            style={{
                              backgroundColor: activeTheme.colors.card,
                              borderColor: activeTheme.colors.border,
                              borderRadius: draftRadius,
                            }}
                          >
                            <div>
                              <div
                                className="h-28 rounded-lg flex items-center justify-center p-2 mb-2 border overflow-hidden"
                                style={{
                                  backgroundColor: activeTheme.colors.bg,
                                  borderColor: activeTheme.colors.border,
                                }}
                              >
                                {img && (img.startsWith("/") || img.startsWith("http")) ? (
                                  <Image
                                    src={img.startsWith("http") ? img : `/${img.replace(/^\//, "")}`}
                                    alt={title}
                                    width={80}
                                    height={80}
                                    className="max-h-full w-auto object-contain"
                                  />
                                ) : (
                                  <span className="text-2xl">🛍️</span>
                                )}
                              </div>
                              <h4 className="text-xs font-bold line-clamp-1" style={{ color: activeTheme.colors.text }}>
                                {title}
                              </h4>
                              <span className="text-xs font-black font-display mt-1 block" style={{ color: activeTheme.colors.text }}>
                                {formatPrice(price)}
                              </span>
                            </div>
                            <button
                              className="mt-2.5 py-1 px-2 text-[10px] font-bold rounded-lg w-full"
                              style={{
                                backgroundColor: activeTheme.colors.button,
                                color: activeTheme.colors.buttonText,
                              }}
                            >
                              Add to Cart
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* ─────────────────────────────────────────────────── */}
                {/* 4. DYNAMIC LIVE FOOTER PREVIEW */}
                {/* ─────────────────────────────────────────────────── */}
                {draftFooterStyle === "multi-column-detailed" && (
                  <footer
                    className="p-5 border-t text-xs"
                    style={{
                      backgroundColor: activeTheme.colors.headerBg,
                      borderColor: activeTheme.colors.border,
                      color: activeTheme.colors.subtext,
                    }}
                  >
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="font-bold mb-1" style={{ color: activeTheme.colors.text }}>{shop.name}</p>
                        <p className="text-[10px]">{shop.heroSubtitle}</p>
                      </div>
                      <div>
                        <p className="font-bold mb-1" style={{ color: activeTheme.colors.text }}>Categories</p>
                        <p className="text-[10px]">{shop.nav.join(" • ")}</p>
                      </div>
                      <div>
                        <p className="font-bold mb-1" style={{ color: activeTheme.colors.text }}>Customer Support</p>
                        <p className="text-[10px]">Help and contact</p>
                      </div>
                    </div>
                    <div className="pt-2 border-t flex justify-between text-[10px]" style={{ borderColor: activeTheme.colors.border }}>
                      <span>&copy; {new Date().getFullYear()} {shop.name}</span>
                      <span>Verified Payments (Visa, MC, PayPal)</span>
                    </div>
                  </footer>
                )}

                {draftFooterStyle === "minimal-clean" && (
                  <footer
                    className="p-4 border-t text-[11px] flex items-center justify-between"
                    style={{
                      backgroundColor: activeTheme.colors.headerBg,
                      borderColor: activeTheme.colors.border,
                      color: activeTheme.colors.subtext,
                    }}
                  >
                    <span className="font-bold" style={{ color: activeTheme.colors.text }}>{shop.name}</span>
                    <div className="flex gap-3">
                      {shop.nav.map((label) => (<span key={label}>{label}</span>))}
                      <span>Privacy</span>
                    </div>
                    <span>&copy; 2026</span>
                  </footer>
                )}

                {draftFooterStyle === "centered-newsletter" && (
                  <footer
                    className="p-5 border-t text-center space-y-2"
                    style={{
                      backgroundColor: activeTheme.colors.headerBg,
                      borderColor: activeTheme.colors.border,
                      color: activeTheme.colors.subtext,
                    }}
                  >
                    <p className="font-bold text-xs" style={{ color: activeTheme.colors.text }}>
                      Join the {shop.name} list
                    </p>
                    <div className="flex justify-center max-w-xs mx-auto gap-1">
                      <input
                        type="text"
                        placeholder="email@domain.com"
                        className="px-2 py-1 text-[10px] rounded border flex-1"
                        style={{ backgroundColor: activeTheme.colors.bg, borderColor: activeTheme.colors.border }}
                      />
                      <button
                        className="px-2.5 py-1 text-[10px] font-bold rounded"
                        style={{ backgroundColor: activeTheme.colors.button, color: activeTheme.colors.buttonText }}
                      >
                        Join
                      </button>
                    </div>
                    <p className="text-[9px] pt-1">&copy; {new Date().getFullYear()} {shop.name}</p>
                  </footer>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ThemeSelectPage;
