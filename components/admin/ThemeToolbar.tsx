"use client";

import React from "react";
import { FiRotateCcw, FiSave } from "react-icons/fi";

interface ThemeToolbarProps {
  configured: boolean;
  published: boolean;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  loadError: string | null;
  saveError: string | null;
  onRetry: () => void;
  onReset: () => void;
  onSave: () => void;
}

export function ThemeActionButtons({
  configured,
  published,
  isLoading,
  isSaving,
  isDirty,
  onReset,
  onSave,
}: Omit<ThemeToolbarProps, "loadError" | "saveError" | "onRetry">) {
  const isSaved = !isDirty && published;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span
        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
          published
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-amber-50 text-amber-700 border-amber-200"
        }`}
      >
        {isLoading
          ? "Loading..."
          : published
          ? "Published"
          : configured
          ? "Configured"
          : "Default (Unpublished)"}
      </span>

      <button
        type="button"
        onClick={onReset}
        disabled={isLoading || isSaving}
        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#D4D4D4] text-[#111B3C] text-xs font-semibold transition-colors shadow-xs disabled:opacity-50"
      >
        <FiRotateCcw className="text-xs" />
        <span>Reset</span>
      </button>

      <button
        type="button"
        onClick={onSave}
        disabled={isLoading || isSaving}
        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-subtle active:scale-95 disabled:opacity-50 ${
          isSaved
            ? "bg-[#FF6B35] text-white hover:bg-[#E85A26]"
            : "bg-[#FF6B35] text-white ring-2 ring-offset-2 ring-[#FF6B35]"
        }`}
      >
        <FiSave className="text-sm" />
        <span>
          {isSaving ? "Saving..." : isSaved ? "Saved & Published" : "Save & Publish"}
        </span>
      </button>
    </div>
  );
}

export function ThemeErrorAlert({
  loadError,
  saveError,
  onRetry,
}: Pick<ThemeToolbarProps, "loadError" | "saveError" | "onRetry">) {
  if (!loadError && !saveError) return null;

  return (
    <div
      role="alert"
      className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center justify-between gap-3"
    >
      <span>{loadError || saveError}</span>
      {loadError && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1 rounded-lg bg-white border border-red-200 font-bold hover:bg-red-100"
        >
          Retry
        </button>
      )}
    </div>
  );
}
