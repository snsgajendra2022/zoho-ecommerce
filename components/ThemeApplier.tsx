"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useThemeStore, themePresetsList } from "@/app/_zustand/themeStore";
import { useStore } from "@/context/StoreContext";
import {
  DEFAULT_THEME_CONFIG,
  getStorefrontTheme,
  normalizeThemeConfiguration,
} from "@/lib/themeApi";

export default function ThemeApplier() {
  const pathname = usePathname();
  const storeContext = useStore();
  const { themeId, fontFamily, borderRadius, applyThemeConfig, resetToDefault } =
    useThemeStore();

  const isAdminRoute = pathname?.startsWith("/admin");
  const isPreviewRoute = pathname?.startsWith("/preview");
  const activeStoreSlug = storeContext?.storeSlug || null;
  const contextTheme = storeContext?.theme;

  // Clean up obsolete localStorage theme key from legacy versions
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("zoho-theme-config");
      } catch {
        // ignore
      }
    }
  }, []);

  // The seller dashboard is not themed: drop any storefront theme left from navigation
  useEffect(() => {
    if (isAdminRoute) resetToDefault();
  }, [isAdminRoute, resetToDefault]);

  // Sync public storefront theme from StoreContext + fresh GET /storefront/{storeSlug}/theme
  useEffect(() => {
    if (isAdminRoute || isPreviewRoute) return;

    if (!activeStoreSlug) {
      resetToDefault();
      return;
    }

    // Prefer theme already provided by SSR / StoreContext — skip an extra /theme round-trip.
    if (contextTheme && typeof contextTheme === "object") {
      const normalized = normalizeThemeConfiguration(contextTheme);
      applyThemeConfig({ ...normalized, storeSlug: activeStoreSlug });
      return;
    }

    let cancelled = false;
    getStorefrontTheme(activeStoreSlug).then((res) => {
      if (cancelled) return;
      if (res.ok && res.data) {
        applyThemeConfig({ ...res.data, storeSlug: activeStoreSlug });
      } else {
        applyThemeConfig({ ...DEFAULT_THEME_CONFIG, storeSlug: activeStoreSlug });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isAdminRoute, isPreviewRoute, activeStoreSlug, contextTheme, applyThemeConfig, resetToDefault]);

  // Apply CSS variables & typography to document
  useEffect(() => {
    if (typeof window === "undefined") return;

    const theme =
      themePresetsList.find((t) => t.id === themeId) ||
      themePresetsList.find((t) => t.id === "monochrome-neutral") ||
      themePresetsList[0];

    const root = document.documentElement;

    root.style.setProperty("--bg-primary", theme.colors.bg);
    root.style.setProperty("--bg-surface", theme.colors.card);
    root.style.setProperty("--text-primary", theme.colors.text);
    root.style.setProperty("--text-secondary", theme.colors.subtext);
    root.style.setProperty("--border-color", theme.colors.border);
    root.style.setProperty("--btn-primary", theme.colors.button);
    root.style.setProperty("--btn-primary-text", theme.colors.buttonText);
    root.style.setProperty("--header-bg", theme.colors.headerBg);
    root.style.setProperty("--badge-bg", theme.colors.badgeBg);
    root.style.setProperty("--badge-text", theme.colors.badgeText);
    // Shades derived from the preset so hover, muted and input colours follow it too
    const { card, text, subtext, border, button, bg } = theme.colors;
    root.style.setProperty("--text-muted", `color-mix(in srgb, ${subtext} 65%, ${bg})`);
    root.style.setProperty("--border-input", `color-mix(in srgb, ${border} 85%, ${text})`);
    root.style.setProperty("--hover-bg", `color-mix(in srgb, ${card} 95%, ${text})`);
    root.style.setProperty("--btn-primary-hover", `color-mix(in srgb, ${button} 85%, ${subtext})`);
    root.style.setProperty("--radius-card", borderRadius || "12px");
    root.style.setProperty("--radius-btn", borderRadius === "4px" ? "4px" : "8px");

    root.setAttribute("data-theme", theme.colors.mode);

    document.body.style.backgroundColor = theme.colors.bg;
    document.body.style.color = theme.colors.text;

    if (fontFamily === "Outfit") {
      document.body.style.fontFamily = "var(--font-outfit), sans-serif";
    } else if (fontFamily === "System") {
      document.body.style.fontFamily = "system-ui, -apple-system, sans-serif";
    } else {
      document.body.style.fontFamily = "var(--font-inter), sans-serif";
    }
  }, [themeId, fontFamily, borderRadius]);

  return null;
}
