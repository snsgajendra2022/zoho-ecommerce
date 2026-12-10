"use client";

import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { layoutPresetsList } from "@/app/_zustand/themeStore";
import { useSellerTheme } from "@/hooks/useSellerTheme";
import { LayoutId } from "@/lib/themeApi";
import { ThemeActionButtons, ThemeErrorAlert } from "@/components/admin/ThemeToolbar";
import {
  FiCheck,
  FiLayout,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";
import Link from "next/link";

const ThemeLayoutPage = () => {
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

  const draftLayoutId = draftConfig.layoutId;

  const activeLayout =
    layoutPresetsList.find((l) => l.id === draftLayoutId) || layoutPresetsList[0];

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
              Storefront Layout Structure
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Choose how your home page is laid out.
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
                <FiLayout className="text-[#111B3C]" />
                <span>Layout Style</span>
              </h2>
              <p className="text-xs text-[#737B8C] mt-0.5">
                Each preset customizes hero composition, category placement, and hardware grid density.
              </p>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
              <span>Selected: <strong>{activeLayout.name.split("(")[0]}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {layoutPresetsList.map((layout) => {
              const isSelected = draftLayoutId === layout.id;
              return (
                <div
                  key={layout.id}
                  onClick={() => updateDraft({ layoutId: layout.id as LayoutId })}
                  className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                    isSelected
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

                    {/* Architecture diagram */}
                    <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl space-y-1.5 mb-3 shadow-2xs font-mono text-[8px] text-[#737B8C]">
                      <div className="h-5 bg-[#F6F8FC] border border-[#E5E8EF] rounded flex items-center justify-center font-bold">
                        Hero: {layout.heroStyle.toUpperCase()}
                      </div>
                      <div className="h-4 bg-[#F5F5F5] border border-[#E5E8EF] rounded flex items-center justify-center">
                        Category: {layout.categoryStyle}
                      </div>
                      <div className="h-6 bg-[#F6F8FC] border border-[#111B3C] rounded flex items-center justify-center font-bold text-[#111B3C]">
                        {layout.productGridCols} Columns Product Feed
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#737B8C] flex items-center justify-between pt-3 border-t border-[#E5E8EF] font-medium">
                    <span>Grid: {layout.productGridCols} Columns</span>
                    <span className="capitalize">{layout.categoryStyle} Categories</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Next / Previous Jump Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EF] flex items-center justify-between">
            <Link
              href="/admin/theme/colors"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E8EF] text-xs font-semibold text-[#111B3C] hover:bg-[#F5F5F5] transition-colors"
            >
              <FiArrowLeft className="text-xs" />
              <span>Prev: Color Palette</span>
            </Link>
            <Link
              href="/admin/theme/header"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-semibold hover:bg-[#E85A26] transition-colors"
            >
              <span>Next: Header Style</span>
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeLayoutPage;
