"use client";

import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { themePresetsList } from "@/app/_zustand/themeStore";
import { useSellerTheme } from "@/hooks/useSellerTheme";
import { ThemeId } from "@/lib/themeApi";
import {
  FiCheck,
  FiSliders,
  FiSun,
  FiMoon,
  FiSave,
  FiRotateCcw,
  FiArrowRight,
} from "react-icons/fi";
import Link from "next/link";

const ThemeColorsPage = () => {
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

  const draftThemeId = draftConfig.themeId;
  const isSaved = !isDirty && published;

  const activeTheme =
    themePresetsList.find((t) => t.id === draftThemeId) || themePresetsList[0];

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
              Color Palette &amp; Visual Mode
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Choose your store colors.
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${published ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
              {published ? "Published" : configured ? "Configured" : "Default (Unpublished)"}
            </span>
            <button
              onClick={handleReset}
              disabled={isLoading || isSaving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#D4D4D4] text-[#111B3C] text-xs font-semibold transition-colors shadow-xs disabled:opacity-50"
            >
              <FiRotateCcw className="text-xs" />
              <span>Reset</span>
            </button>

            <button
              onClick={handleSave}
              disabled={isLoading || isSaving}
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

        {(loadError || saveError) && (
          <div role="alert" className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center justify-between gap-3">
            <span>{loadError || saveError}</span>
            {loadError && (
              <button onClick={fetchTheme} className="px-3 py-1 rounded-lg bg-white border border-red-200 font-bold hover:bg-red-100">
                Retry
              </button>
            )}
          </div>
        )}

        {/* Main Configuration Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] border-t-2 border-t-[#111B3C] p-6 lg:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E8EF]">
            <div>
              <h2 className="text-lg lg:text-xl font-extrabold text-[#111B3C] font-display flex items-center gap-2 mt-1.5">
                <FiSliders className="text-[#111B3C]" />
                <span>Color Presets</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {themePresetsList.map((theme) => {
              const isSelected = draftThemeId === theme.id;
              return (
                <div
                  key={theme.id}
                  onClick={() => updateDraft({ themeId: theme.id as ThemeId })}
                  className={`rounded-xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                    isSelected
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

          {/* Palette Inspector Details */}
          <div className="p-6 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl">
            <h3 className="text-xs font-bold text-[#111B3C] uppercase tracking-wider mb-4">
              Active Color Tokens Breakdown ({activeTheme.name})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3 bg-white border border-[#E5E8EF] rounded-lg">
                <div className="w-full h-8 rounded mb-2 border" style={{ backgroundColor: activeTheme.colors.bg }} />
                <div className="font-bold text-[#111B3C] text-[11px]">Background</div>
                <div className="font-mono text-[#737B8C] text-[10px]">{activeTheme.colors.bg}</div>
              </div>
              <div className="p-3 bg-white border border-[#E5E8EF] rounded-lg">
                <div className="w-full h-8 rounded mb-2 border" style={{ backgroundColor: activeTheme.colors.card }} />
                <div className="font-bold text-[#111B3C] text-[11px]">Card Surface</div>
                <div className="font-mono text-[#737B8C] text-[10px]">{activeTheme.colors.card}</div>
              </div>
              <div className="p-3 bg-white border border-[#E5E8EF] rounded-lg">
                <div className="w-full h-8 rounded mb-2 border" style={{ backgroundColor: activeTheme.colors.text }} />
                <div className="font-bold text-[#111B3C] text-[11px]">Main Text</div>
                <div className="font-mono text-[#737B8C] text-[10px]">{activeTheme.colors.text}</div>
              </div>
              <div className="p-3 bg-white border border-[#E5E8EF] rounded-lg">
                <div className="w-full h-8 rounded mb-2 border" style={{ backgroundColor: activeTheme.colors.subtext }} />
                <div className="font-bold text-[#111B3C] text-[11px]">Subtext</div>
                <div className="font-mono text-[#737B8C] text-[10px]">{activeTheme.colors.subtext}</div>
              </div>
              <div className="p-3 bg-white border border-[#E5E8EF] rounded-lg">
                <div className="w-full h-8 rounded mb-2 border" style={{ backgroundColor: activeTheme.colors.button }} />
                <div className="font-bold text-[#111B3C] text-[11px]">Button CTA</div>
                <div className="font-mono text-[#737B8C] text-[10px]">{activeTheme.colors.button}</div>
              </div>
              <div className="p-3 bg-white border border-[#E5E8EF] rounded-lg">
                <div className="w-full h-8 rounded mb-2 border" style={{ backgroundColor: activeTheme.colors.border }} />
                <div className="font-bold text-[#111B3C] text-[11px]">Borders</div>
                <div className="font-mono text-[#737B8C] text-[10px]">{activeTheme.colors.border}</div>
              </div>
            </div>
          </div>

          {/* Next Step Jump Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EF] flex items-center justify-between">
            <Link
              href="/admin/theme"
              className="text-xs font-semibold text-[#737B8C] hover:text-[#111B3C] transition-colors"
            >
              ← Back to Customizer Hub
            </Link>
            <Link
              href="/admin/theme/layout"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-semibold hover:bg-[#E85A26] transition-colors"
            >
              <span>Next: Storefront Layout</span>
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeColorsPage;
