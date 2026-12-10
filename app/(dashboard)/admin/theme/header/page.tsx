"use client";

import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { headerPresetsList } from "@/app/_zustand/themeStore";
import { useSellerTheme } from "@/hooks/useSellerTheme";
import { HeaderStyle } from "@/lib/themeApi";
import { ThemeActionButtons, ThemeErrorAlert } from "@/components/admin/ThemeToolbar";
import {
  FiCheck,
  FiCompass,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";
import Link from "next/link";

const ThemeHeaderPage = () => {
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

  const draftHeaderStyle = draftConfig.headerStyle;

  const activeHeader =
    headerPresetsList.find((h) => h.id === draftHeaderStyle) || headerPresetsList[0];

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
              Custom Header Navigation Style
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Customize the storefront header hierarchy, search placement, topbar promotion announcement, and navigation bars.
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
                <FiCompass className="text-[#111B3C]" />
                <span>Header Style</span>
              </h2>
              <p className="text-xs text-[#737B8C] mt-0.5">
                Choose between standard multi-tier commerce navigation, minimal floating island bar, or centered luxury branding.
              </p>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center gap-2 text-xs font-semibold text-[#111B3C] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#111B3C] animate-pulse" />
              <span>Selected: <strong>{activeHeader.name}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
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
                            <span>Free Shipping</span>
                            <span>Sign In • Register</span>
                          </div>
                          <div className="h-6 bg-white border border-[#111B3C] rounded text-[8px] flex items-center justify-between px-2 font-bold">
                            <span>Zoho Logo</span>
                            <span className="bg-[#F6F8FC] border px-2 py-0.5 rounded text-[7px] text-[#737B8C]">Live Search</span>
                            <span>Cart (3)</span>
                          </div>
                          <div className="h-4 bg-[#111B3C] text-white rounded text-[7px] flex items-center justify-center gap-2 font-mono">
                            <span>Phones</span><span>Laptops</span><span>Audio</span>
                          </div>
                        </>
                      )}

                      {hdr.id === "minimal-floating" && (
                        <>
                          <div className="h-8 bg-white border border-[#111B3C] rounded-xl shadow-xs flex items-center justify-between px-3 text-[8px] font-bold">
                            <span>Zoho Ecommerce</span>
                            <div className="flex gap-1.5 text-[7px] text-[#737B8C]">
                              <span>Phones</span><span>Laptops</span><span>Audio</span>
                            </div>
                            <span className="bg-[#111B3C] text-white px-1.5 py-0.5 rounded text-[7px]">Cart</span>
                          </div>
                        </>
                      )}

                      {hdr.id === "centered-luxury" && (
                        <>
                          <div className="h-3.5 bg-[#111B3C] text-white rounded text-[7px] flex items-center justify-center font-bold tracking-widest">
                            ANNOUNCEMENT BAR
                          </div>
                          <div className="h-8 bg-white border border-[#E5E8EF] rounded flex items-center justify-between px-2 text-[8px]">
                            <span className="text-[7px] text-[#737B8C]">Phones • Laptops</span>
                            <span className="font-extrabold tracking-widest uppercase">ZOHO LUXE</span>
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

          {/* Next / Previous Jump Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EF] flex items-center justify-between">
            <Link
              href="/admin/theme/layout"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E8EF] text-xs font-semibold text-[#111B3C] hover:bg-[#F5F5F5] transition-colors"
            >
              <FiArrowLeft className="text-xs" />
              <span>Prev: Storefront Layout</span>
            </Link>
            <Link
              href="/admin/theme/footer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-semibold hover:bg-[#E85A26] transition-colors"
            >
              <span>Next: Footer Style</span>
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeHeaderPage;
