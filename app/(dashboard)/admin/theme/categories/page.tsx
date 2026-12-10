"use client";

import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { categoryPresetsList } from "@/app/_zustand/themeStore";
import { useSellerTheme } from "@/hooks/useSellerTheme";
import { CategoryStyle } from "@/lib/themeApi";
import { ThemeActionButtons, ThemeErrorAlert } from "@/components/admin/ThemeToolbar";
import {
  FiCheck,
  FiGrid,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";
import Link from "next/link";

const ThemeCategoriesPage = () => {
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

  const draftCategoryStyle = draftConfig.categoryStyle;

  const activeCategory =
    categoryPresetsList.find((c) => c.id === draftCategoryStyle) || categoryPresetsList[0];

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
              Custom Category Showcase Layout
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Select how product categories are highlighted across the storefront (Circle Avatars, Bento Grid, Pill Tabs, or Luxury Cards).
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
        <div className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
            <div>
              <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                <FiGrid className="text-[#111B3C]" />
                <span>Category Showcase Style</span>
              </h2>
              <p className="text-xs text-[#737B8C] mt-0.5">
                Choose the visual style and interaction pattern for department navigation on the storefront.
              </p>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
              <span>Selected: <strong>{activeCategory.name}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {categoryPresetsList.map((catPreset) => {
              const isSelected = draftCategoryStyle === catPreset.id;
              return (
                <div
                  key={catPreset.id}
                  onClick={() => updateDraft({ categoryStyle: catPreset.id as CategoryStyle })}
                  className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                    isSelected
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
                            <span className="text-[6px] font-bold">Phones</span>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center text-[7px] font-bold">💻</div>
                            <span className="text-[6px]">Laptops</span>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center text-[7px] font-bold">🎧</div>
                            <span className="text-[6px]">Audio</span>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E8EF] flex items-center justify-center text-[7px] font-bold">📷</div>
                            <span className="text-[6px]">Cameras</span>
                          </div>
                        </div>
                      )}

                      {catPreset.id === "bento" && (
                        <div className="grid grid-cols-3 gap-1.5 py-1">
                          <div className="p-1.5 bg-[#F5F5F5] border rounded flex flex-col items-center text-center">
                            <span className="text-[8px]">📱</span>
                            <span className="text-[6px] font-bold">Phones</span>
                          </div>
                          <div className="p-1.5 bg-[#F5F5F5] border rounded flex flex-col items-center text-center">
                            <span className="text-[8px]">💻</span>
                            <span className="text-[6px] font-bold">Laptops</span>
                          </div>
                          <div className="p-1.5 bg-[#F5F5F5] border rounded flex flex-col items-center text-center">
                            <span className="text-[8px]">🎧</span>
                            <span className="text-[6px] font-bold">Audio</span>
                          </div>
                        </div>
                      )}

                      {catPreset.id === "pill-scroll" && (
                        <div className="flex items-center justify-center gap-1.5 py-1">
                          <span className="px-2 py-0.5 rounded-full bg-[#111B3C] text-white text-[7px] font-bold">All</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F5F5F5] border text-[7px]">Smartphones</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F5F5F5] border text-[7px]">Laptops</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F5F5F5] border text-[7px]">Cameras</span>
                        </div>
                      )}

                      {catPreset.id === "card-grid" && (
                        <div className="grid grid-cols-2 gap-2 py-1">
                          <div className="p-1.5 bg-[#F5F5F5] border rounded flex items-center justify-between">
                            <span className="text-[6px] font-bold">Smartphones</span>
                            <span className="text-[8px]">📱</span>
                          </div>
                          <div className="p-1.5 bg-[#F5F5F5] border rounded flex items-center justify-between">
                            <span className="text-[6px] font-bold">Laptops</span>
                            <span className="text-[8px]">💻</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] text-[#737B8C] flex items-center justify-between pt-3 border-t border-[#E5E8EF] font-medium">
                    <span>Type: {catPreset.id}</span>
                    <span>Live Storefront Active</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Next / Previous Jump Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EF] flex items-center justify-between">
            <Link
              href="/admin/theme/footer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E8EF] text-xs font-semibold text-[#111B3C] hover:bg-[#F5F5F5] transition-colors"
            >
              <FiArrowLeft className="text-xs" />
              <span>Prev: Footer Style</span>
            </Link>
            <Link
              href="/admin/theme/typography"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-semibold hover:bg-[#E85A26] transition-colors"
            >
              <span>Next: Typography &amp; Radius</span>
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeCategoriesPage;
