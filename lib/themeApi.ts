import apiClient from "@/lib/api";

export const THEME_IDS = [
  "copper-atelier",
  "monochrome-neutral",
  "pure-white",
  "slate-minimal",
  "obsidian-dark",
  "warm-sandstone",
] as const;

export const LAYOUT_IDS = [
  "standard-grid",
  "bento-showcase",
  "minimal-catalog",
] as const;

export const HEADER_STYLES = [
  "standard-modern",
  "minimal-floating",
  "centered-luxury",
] as const;

export const FOOTER_STYLES = [
  "multi-column-detailed",
  "minimal-clean",
  "centered-newsletter",
] as const;

export const CATEGORY_STYLES = [
  "circle",
  "bento",
  "pill-scroll",
  "card-grid",
] as const;

export const FONT_FAMILIES = [
  "Inter",
  "Outfit",
  "System",
] as const;

export const BORDER_RADII = [
  "4px",
  "8px",
  "12px",
  "16px",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];
export type LayoutId = (typeof LAYOUT_IDS)[number];
export type HeaderStyle = (typeof HEADER_STYLES)[number];
export type FooterStyle = (typeof FOOTER_STYLES)[number];
export type CategoryStyle = (typeof CATEGORY_STYLES)[number];
export type FontFamily = (typeof FONT_FAMILIES)[number];
export type BorderRadius = (typeof BORDER_RADII)[number];

export interface ThemeConfiguration {
  themeId: ThemeId;
  layoutId: LayoutId;
  headerStyle: HeaderStyle;
  footerStyle: FooterStyle;
  categoryStyle: CategoryStyle;
  fontFamily: FontFamily;
  borderRadius: BorderRadius;
}

export interface SellerThemeResponse extends ThemeConfiguration {
  storeSlug: string;
  configured: boolean;
  published: boolean;
}

export interface ThemeApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  message?: string;
  error?: string;
}

export const DEFAULT_THEME_CONFIG: ThemeConfiguration = {
  themeId: "monochrome-neutral",
  layoutId: "standard-grid",
  headerStyle: "standard-modern",
  footerStyle: "multi-column-detailed",
  categoryStyle: "circle",
  fontFamily: "Inter",
  borderRadius: "12px",
};

function isAllowedValue<T extends readonly string[]>(
  allowed: T,
  val: unknown
): val is T[number] {
  return typeof val === "string" && (allowed as readonly string[]).includes(val);
}

export function normalizeThemeConfiguration(raw: any): ThemeConfiguration {
  const src = raw?.theme || raw || {};
  return {
    themeId: isAllowedValue(THEME_IDS, src.themeId) ? src.themeId : DEFAULT_THEME_CONFIG.themeId,
    layoutId: isAllowedValue(LAYOUT_IDS, src.layoutId) ? src.layoutId : DEFAULT_THEME_CONFIG.layoutId,
    headerStyle: isAllowedValue(HEADER_STYLES, src.headerStyle) ? src.headerStyle : DEFAULT_THEME_CONFIG.headerStyle,
    footerStyle: isAllowedValue(FOOTER_STYLES, src.footerStyle) ? src.footerStyle : DEFAULT_THEME_CONFIG.footerStyle,
    categoryStyle: isAllowedValue(CATEGORY_STYLES, src.categoryStyle) ? src.categoryStyle : DEFAULT_THEME_CONFIG.categoryStyle,
    fontFamily: isAllowedValue(FONT_FAMILIES, src.fontFamily) ? src.fontFamily : DEFAULT_THEME_CONFIG.fontFamily,
    borderRadius: isAllowedValue(BORDER_RADII, src.borderRadius) ? src.borderRadius : DEFAULT_THEME_CONFIG.borderRadius,
  };
}

export function validateThemeConfiguration(
  config: Partial<ThemeConfiguration>
): string | null {
  if (!config.themeId || !isAllowedValue(THEME_IDS, config.themeId)) {
    return `Unsupported or missing themeId. Allowed: ${THEME_IDS.join(", ")}`;
  }
  if (!config.layoutId || !isAllowedValue(LAYOUT_IDS, config.layoutId)) {
    return `Unsupported or missing layoutId. Allowed: ${LAYOUT_IDS.join(", ")}`;
  }
  if (!config.headerStyle || !isAllowedValue(HEADER_STYLES, config.headerStyle)) {
    return `Unsupported or missing headerStyle. Allowed: ${HEADER_STYLES.join(", ")}`;
  }
  if (!config.footerStyle || !isAllowedValue(FOOTER_STYLES, config.footerStyle)) {
    return `Unsupported or missing footerStyle. Allowed: ${FOOTER_STYLES.join(", ")}`;
  }
  if (!config.categoryStyle || !isAllowedValue(CATEGORY_STYLES, config.categoryStyle)) {
    return `Unsupported or missing categoryStyle. Allowed: ${CATEGORY_STYLES.join(", ")}`;
  }
  if (!config.fontFamily || !isAllowedValue(FONT_FAMILIES, config.fontFamily)) {
    return `Unsupported or missing fontFamily. Allowed: ${FONT_FAMILIES.join(", ")}`;
  }
  if (!config.borderRadius || !isAllowedValue(BORDER_RADII, config.borderRadius)) {
    return `Unsupported or missing borderRadius. Allowed: ${BORDER_RADII.join(", ")}`;
  }
  return null;
}

function extractBackendError(json: any, status: number, fallback: string): string {
  const specific =
    json?.errorDescription ||
    json?.errorMessage ||
    json?.message ||
    json?.statusDescription ||
    json?.error;

  if (specific && typeof specific === "string" && specific.trim()) {
    return specific.trim();
  }

  if (status === 403) return "Access denied. Seller authentication is required for this store.";
  if (status === 404) return "Store not found.";
  if (status === 502 || status === 503) {
    return "Unable to reach the theme service. Please try again.";
  }
  return fallback;
}

/**
 * GET /admin/stores/{storeSlug}/theme
 * Fetches the authenticated seller's saved theme configuration (or backend defaults if unconfigured).
 */
export async function getSellerTheme(
  storeSlug: string
): Promise<ThemeApiResult<SellerThemeResponse>> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, data: null, error: "Store slug is required." };
  }

  try {
    const res = await apiClient.get(
      `/admin/stores/${encodeURIComponent(cleanSlug)}/theme`,
      { authType: "seller", cache: "no-store" }
    );

    const json = await res.json().catch(() => null);
    const hasLogicalError =
      typeof json?.statusCode === "number" && json.statusCode >= 400;

    if (!res.ok || hasLogicalError) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: extractBackendError(json, res.status, `Failed to load theme (HTTP ${res.status})`),
      };
    }

    const rawData = json?.data ?? json ?? {};
    const normalized = normalizeThemeConfiguration(rawData);

    return {
      ok: true,
      status: 200,
      data: {
        storeSlug: String(rawData?.storeSlug || cleanSlug),
        ...normalized,
        configured: Boolean(rawData?.configured),
        published: Boolean(rawData?.published),
      },
      message: json?.successMessage,
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 500,
      data: null,
      error: err?.message || "Network error loading theme configuration.",
    };
  }
}

/**
 * PUT /admin/stores/{storeSlug}/theme
 * Creates or updates and immediately publishes the seller's theme configuration.
 */
export async function saveSellerTheme(
  storeSlug: string,
  configuration: ThemeConfiguration
): Promise<ThemeApiResult<SellerThemeResponse>> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, data: null, error: "Store slug is required." };
  }

  const validationError = validateThemeConfiguration(configuration);
  if (validationError) {
    return { ok: false, status: 400, data: null, error: validationError };
  }

  const payload: ThemeConfiguration = {
    themeId: configuration.themeId,
    layoutId: configuration.layoutId,
    headerStyle: configuration.headerStyle,
    footerStyle: configuration.footerStyle,
    categoryStyle: configuration.categoryStyle,
    fontFamily: configuration.fontFamily,
    borderRadius: configuration.borderRadius,
  };

  try {
    const res = await apiClient.put(
      `/admin/stores/${encodeURIComponent(cleanSlug)}/theme`,
      payload,
      { authType: "seller" }
    );

    const json = await res.json().catch(() => null);
    const hasLogicalError =
      typeof json?.statusCode === "number" && json.statusCode >= 400;

    if (!res.ok || hasLogicalError) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: extractBackendError(json, res.status, `Failed to save theme (HTTP ${res.status})`),
      };
    }

    const rawData = json?.data ?? json ?? {};
    const normalized = normalizeThemeConfiguration({ ...payload, ...rawData });

    return {
      ok: true,
      status: 200,
      data: {
        storeSlug: String(rawData?.storeSlug || cleanSlug),
        ...normalized,
        configured: rawData?.configured !== undefined ? Boolean(rawData.configured) : true,
        published: rawData?.published !== undefined ? Boolean(rawData.published) : true,
      },
      message:
        json?.successMessage ||
        json?.message ||
        "Theme configuration saved successfully",
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 500,
      data: null,
      error: err?.message || "Network error saving theme configuration.",
    };
  }
}

/**
 * GET /storefront/{storeSlug}/theme
 * Fetches the public published theme configuration for a storefront.
 */
export async function getStorefrontTheme(
  storeSlug: string
): Promise<ThemeApiResult<ThemeConfiguration>> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, data: null, error: "Store slug is required." };
  }

  try {
    const res = await apiClient.get(
      `/storefront/${encodeURIComponent(cleanSlug)}/theme`,
      { cache: "no-store", redirectOn401: false }
    );

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: extractBackendError(json, res.status, `Failed to load storefront theme (HTTP ${res.status})`),
      };
    }

    const rawTheme = json?.data?.theme ?? json?.theme ?? json?.data ?? json;
    return {
      ok: true,
      status: 200,
      data: normalizeThemeConfiguration(rawTheme),
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 500,
      data: null,
      error: err?.message || "Network error loading storefront theme.",
    };
  }
}
