"use client";

import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { useSellerTheme } from "@/hooks/useSellerTheme";
import { FontFamily, BorderRadius } from "@/lib/themeApi";
import { ThemeActionButtons, ThemeErrorAlert } from "@/components/admin/ThemeToolbar";
import {
  FiType,
  FiSliders,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";
import Link from "next/link";

const ThemeTypographyPage = () => {
  const {
    draftConfig,
    configured,
    published,
    isLoading,
    isSaving,
    isDirty,
    loadError,
    saveError,
    fetchTheme,
    updateDraft,
    saveAndPublish,
    resetDraftToDefaults,
  } = useSellerTheme();

  const draftFont = draftConfig.fontFamily;
  const draftRadius = draftConfig.borderRadius;

  const handleSave = async () => {
    await saveAndPublish();
  };

  const handleReset = () => {
    resetDraftToDefaults();
  };

  return (
    <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Page Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#E5E8EF]">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] font-display">
              Typography & Corners
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Fine-tune the storefront typography font family and button/card corner radius curvature across all pages.
            </p>
          </div>

          <ThemeActionButtons
            configured={configured}
            published={published}
            isLoading={isLoading}
            isSaving={isSaving}
            isDirty={isDirty}
            onReset={handleReset}
            onSave={handleSave}
          />
        </div>

        <ThemeErrorAlert loadError={loadError} saveError={saveError} onRetry={fetchTheme} />

        {/* Main Configuration Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
            <div>
              <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                <FiSliders className="text-[#111B3C]" />
                <span>Typography &amp; Border Radius Geometry</span>
              </h2>
              <p className="text-xs text-[#737B8C] mt-0.5">
                Apply system or Google variable fonts and control the sharpness vs softness of all cards, inputs, and buttons.
              </p>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
              <span>Active: <strong>{draftFont}</strong> • <strong>{draftRadius}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="p-5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl flex flex-col justify-between">
              <div>
                <label className="text-xs font-bold text-[#111B3C] mb-2 block">
                  Storefront Font Family
                </label>
                <select
                  value={draftFont}
                  onChange={(e) => updateDraft({ fontFamily: e.target.value as FontFamily })}
                  className="w-full px-3.5 h-10 bg-white border border-[#E5E8EF] rounded-xl text-xs text-[#111B3C] font-bold focus:outline-none focus:border-[#FF6B35] transition-all shadow-2xs cursor-pointer"
                >
                  <option value="Inter">Inter (Default Clean Neutral Sans)</option>
                  <option value="Outfit">Outfit (Geometric Modern Tech)</option>
                  <option value="System">System Native Sans</option>
                </select>
                <p className="text-[11px] text-[#737B8C] mt-2">
                  Applied across headings, body typography, product titles, and prices.
                </p>
              </div>
            </div>

            <div className="p-5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl flex flex-col justify-between">
              <div>
                <label className="text-xs font-bold text-[#111B3C] mb-2 block">
                  UI Corner Radius Curvature
                </label>
                <select
                  value={draftRadius}
                  onChange={(e) => updateDraft({ borderRadius: e.target.value as BorderRadius })}
                  className="w-full px-3.5 h-10 bg-white border border-[#E5E8EF] rounded-xl text-xs text-[#111B3C] font-bold focus:outline-none focus:border-[#FF6B35] transition-all shadow-2xs cursor-pointer"
                >
                  <option value="12px">12px (Modern Standard Rounded)</option>
                  <option value="8px">8px (Subtle Rounded)</option>
                  <option value="16px">16px (Curved Smooth)</option>
                  <option value="4px">4px (Sharp Minimalist)</option>
                </select>
                <p className="text-[11px] text-[#737B8C] mt-2">
                  Configures product cards, modals, form inputs, badges, and CTA buttons.
                </p>
              </div>
            </div>

            <div className="p-5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#111B3C] uppercase tracking-wider block mb-2">
                  Live Shape &amp; Typography Inspector
                </span>
                <div
                  className="p-4 bg-white border border-[#111B3C] flex items-center justify-between shadow-2xs"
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
                  <div>
                    <div className="text-xs font-bold text-[#111B3C]">{draftFont} Sans</div>
                    <div className="text-[10px] text-[#737B8C]">Live Dynamic Rendering</div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded bg-[#111B3C] text-white font-mono font-bold">
                    {draftRadius}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Next / Previous Jump Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EF] flex items-center justify-between">
            <Link
              href="/admin/theme/categories"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E8EF] text-xs font-semibold text-[#111B3C] hover:bg-[#F5F5F5] transition-colors"
            >
              <FiArrowLeft className="text-xs" />
              <span>Prev: Category Showcase</span>
            </Link>
            <Link
              href="/admin/theme/preview"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-semibold hover:bg-[#E85A26] transition-colors"
            >
              <span>Next: Live Preview</span>
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeTypographyPage;
