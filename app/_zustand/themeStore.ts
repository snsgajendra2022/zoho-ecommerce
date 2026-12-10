import { create } from "zustand";
import {
  ThemeId,
  LayoutId,
  HeaderStyle,
  FooterStyle,
  CategoryStyle,
  FontFamily,
  BorderRadius,
  ThemeConfiguration,
  DEFAULT_THEME_CONFIG,
} from "@/lib/themeApi";

export interface ThemeColors {
  bg: string;
  card: string;
  text: string;
  subtext: string;
  border: string;
  button: string;
  buttonText: string;
  headerBg: string;
  badgeBg: string;
  badgeText: string;
  mode: "light" | "dark";
}

export interface ThemePreset {
  id: string;
  name: string;
  tagline: string;
  colors: ThemeColors;
}

export interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  heroStyle: "slider" | "split" | "minimal-banner";
  categoryStyle: "circle" | "bento" | "pill-scroll";
  productGridCols: 3 | 4 | 2;
  showTrendingBanner: boolean;
}

export interface HeaderPreset {
  id: string;
  name: string;
  tagline: string;
  description: string;
  hasTopbar: boolean;
  navStyle: "bar" | "inline" | "centered";
}

export interface FooterPreset {
  id: string;
  name: string;
  tagline: string;
  description: string;
  columns: number;
  showNewsletterCard: boolean;
}

export interface CategoryPreset {
  id: "circle" | "bento" | "pill-scroll" | "card-grid";
  name: string;
  tagline: string;
  description: string;
}

export const categoryPresetsList: CategoryPreset[] = [
  {
    id: "circle",
    name: "Circular Showcase Carousel",
    tagline: "Classic circular avatar cards with smooth horizontal scroll and live count badges.",
    description: "High-engagement circular category avatars designed for intuitive horizontal touch swiping and fast browsing.",
  },
  {
    id: "bento",
    name: "Bento Modern Grid",
    tagline: "Asymmetric 6-card Bento layout with clean icons and subtle border elevation.",
    description: "Modern app-style Bento tiles with dedicated hardware category badges, high contrast icons, and hover lift effects.",
  },
  {
    id: "pill-scroll",
    name: "Interactive Pill Filter Bar",
    tagline: "Horizontal pill buttons that dynamically filter live hardware on the storefront.",
    description: "Compact filter navigation bar with active indicator state that instantly filters and organizes the product feed.",
  },
  {
    id: "card-grid",
    name: "Luxury Featured Cards",
    tagline: "High-impact card grid with large category artwork and direct action badges.",
    description: "Magazine-style elevated category cards with large hardware visuals, subtext descriptions, and forward arrow links.",
  },
];

export const themePresetsList: ThemePreset[] = [
  {
    id: "copper-atelier",
    name: "Copper Atelier",
    tagline: "Warm artisanal copper accents with refined ivory surfaces.",
    colors: {
      bg: "#FBF8F4",
      card: "#FFFFFF",
      text: "#1F1612",
      subtext: "#6E5A4F",
      border: "#E6DDD3",
      button: "#B45309",
      buttonText: "#FFFFFF",
      headerBg: "#FFFFFF",
      badgeBg: "#92400E",
      badgeText: "#FFFFFF",
      mode: "light",
    },
  },
  {
    id: "monochrome-neutral",
    name: "Modern Monochrome (#FAFAFA)",
    tagline: "Active project theme with zero accent colors and premium contrast.",
    colors: {
      bg: "#FAFAFA",
      card: "#FFFFFF",
      text: "#171717",
      subtext: "#737373",
      border: "#E5E5E5",
      button: "#171717",
      buttonText: "#FFFFFF",
      headerBg: "#FFFFFF",
      badgeBg: "#171717",
      badgeText: "#FFFFFF",
      mode: "light",
    },
  },
  {
    id: "pure-white",
    name: "Pure Minimal White",
    tagline: "Stark, border-driven aesthetic tailored for luxury boutique tech stores.",
    colors: {
      bg: "#FFFFFF",
      card: "#FAFAFA",
      text: "#0A0A0A",
      subtext: "#6B7280",
      border: "#E5E7EB",
      button: "#000000",
      buttonText: "#FFFFFF",
      headerBg: "#FFFFFF",
      badgeBg: "#000000",
      badgeText: "#FFFFFF",
      mode: "light",
    },
  },
  {
    id: "slate-minimal",
    name: "Slate Studio",
    tagline: "Sophisticated cool-toned slate neutrals with deep graphite typography.",
    colors: {
      bg: "#F8FAFC",
      card: "#FFFFFF",
      text: "#0F172A",
      subtext: "#64748B",
      border: "#E2E8F0",
      button: "#0F172A",
      buttonText: "#FFFFFF",
      headerBg: "#FFFFFF",
      badgeBg: "#0F172A",
      badgeText: "#FFFFFF",
      mode: "light",
    },
  },
  {
    id: "obsidian-dark",
    name: "Obsidian Dark Luxe",
    tagline: "Ultra-premium dark mode with OLED deep blacks and high-contrast panels.",
    colors: {
      bg: "#09090B",
      card: "#18181B",
      text: "#FAFAFA",
      subtext: "#A1A1AA",
      border: "#27272A",
      button: "#FAFAFA",
      buttonText: "#09090B",
      headerBg: "#121215",
      badgeBg: "#FAFAFA",
      badgeText: "#09090B",
      mode: "dark",
    },
  },
  {
    id: "warm-sandstone",
    name: "Warm Sandstone",
    tagline: "Nordic organic aesthetic with subtle warm ceramic undertones.",
    colors: {
      bg: "#F5F2EB",
      card: "#FAF8F5",
      text: "#1C1917",
      subtext: "#78716C",
      border: "#E7E2D9",
      button: "#1C1917",
      buttonText: "#FAF8F5",
      headerBg: "#FAF8F5",
      badgeBg: "#1C1917",
      badgeText: "#FAF8F5",
      mode: "light",
    },
  },
];

export const layoutPresetsList: LayoutPreset[] = [
  {
    id: "standard-grid",
    name: "Modern Storefront (Hero + Circle Categories + 4-Col Grid)",
    description: "Standard flagship layout featuring high-impact hero slider, circular category showcase, and 4-column product grid.",
    heroStyle: "slider",
    categoryStyle: "circle",
    productGridCols: 4,
    showTrendingBanner: true,
  },
  {
    id: "bento-showcase",
    name: "Bento Split Showcase (Split Hero + Bento Grid + Trending)",
    description: "Modern split-screen hero showcase with asymmetric Bento category tiles and high-contrast product highlights.",
    heroStyle: "split",
    categoryStyle: "bento",
    productGridCols: 3,
    showTrendingBanner: true,
  },
  {
    id: "minimal-catalog",
    name: "Minimalist Studio (Compact Banner + Pill Navigation + 3-Col Luxury)",
    description: "Streamlined luxury layout with compact typography banner, pill navigation, and oversized 3-column product cards.",
    heroStyle: "minimal-banner",
    categoryStyle: "pill-scroll",
    productGridCols: 3,
    showTrendingBanner: false,
  },
];

export const headerPresetsList: HeaderPreset[] = [
  {
    id: "standard-modern",
    name: "Flagship 2-Tier Header",
    tagline: "Top promotion bar + full search + horizontal category navigation strip.",
    description: "Complete flagship navigation with announcement topbar, live search input, customer account actions, and dedicated category links.",
    hasTopbar: true,
    navStyle: "bar",
  },
  {
    id: "minimal-floating",
    name: "Sleek Floating Header",
    tagline: "Streamlined compact single-tier navigation bar with glassmorphism blur.",
    description: "Single-tier floating header with integrated search modal trigger, inline category links, and instant shopping cart badge.",
    hasTopbar: false,
    navStyle: "inline",
  },
  {
    id: "centered-luxury",
    name: "Centered Luxury Boutique",
    tagline: "Centered premium logo with balanced dual-side navigation and account links.",
    description: "Luxury brand layout with centered typography logo, left-aligned category links, and right-aligned quick actions with top shipping notice.",
    hasTopbar: true,
    navStyle: "centered",
  },
];

export const footerPresetsList: FooterPreset[] = [
  {
    id: "multi-column-detailed",
    name: "5-Column Enterprise Footer",
    tagline: "Comprehensive brand overview with contact details, 4 link columns & payment cards.",
    description: "Flagship footer featuring brand mission statement, direct phone/email support, categorized links, newsletter, payment badges, and legal terms.",
    columns: 5,
    showNewsletterCard: false,
  },
  {
    id: "minimal-clean",
    name: "Minimalist Studio Footer",
    tagline: "Compact 2-tier clean layout with horizontal navigation links and social icons.",
    description: "Clean modern footer with brand logo, single horizontal navigation link row, social media buttons, and payment security badges.",
    columns: 2,
    showNewsletterCard: false,
  },
  {
    id: "centered-newsletter",
    name: "High-Impact Newsletter Footer",
    tagline: "Featured email drop subscription card + centered social links & quick legal bar.",
    description: "Conversion-optimized footer showcasing prominent hardware newsletter subscription card, centered category shortcuts, and social channels.",
    columns: 1,
    showNewsletterCard: true,
  },
];

interface ThemeState {
  themeId: ThemeId;
  layoutId: LayoutId;
  headerStyle: HeaderStyle;
  footerStyle: FooterStyle;
  categoryStyle: CategoryStyle;
  fontFamily: FontFamily;
  borderRadius: BorderRadius;
  configured: boolean;
  published: boolean;
  activeStoreSlug: string | null;

  // In-memory state actions (persisted via backend APIs, not localStorage)
  setThemeId: (id: ThemeId | string) => void;
  setLayoutId: (id: LayoutId | string) => void;
  setHeaderStyle: (style: HeaderStyle | string) => void;
  setFooterStyle: (style: FooterStyle | string) => void;
  setCategoryStyle: (style: CategoryStyle) => void;
  setFontFamily: (font: FontFamily | string) => void;
  setBorderRadius: (radius: BorderRadius | string) => void;
  applyThemeConfig: (
    config: Partial<ThemeConfiguration> & {
      configured?: boolean;
      published?: boolean;
      storeSlug?: string | null;
    }
  ) => void;
  resetToDefault: () => void;

  // Computed helpers
  getTheme: () => ThemePreset;
  getLayout: () => LayoutPreset;
  getHeader: () => HeaderPreset;
  getFooter: () => FooterPreset;
  getCategory: () => CategoryPreset;
}

export const useThemeStore = create<ThemeState>()((set, get) => ({
  ...DEFAULT_THEME_CONFIG,
  configured: false,
  published: false,
  activeStoreSlug: null,

  setThemeId: (themeId) => set({ themeId: themeId as ThemeId }),
  setLayoutId: (layoutId) => set({ layoutId: layoutId as LayoutId }),
  setHeaderStyle: (headerStyle) => set({ headerStyle: headerStyle as HeaderStyle }),
  setFooterStyle: (footerStyle) => set({ footerStyle: footerStyle as FooterStyle }),
  setCategoryStyle: (categoryStyle) => set({ categoryStyle }),
  setFontFamily: (fontFamily) => set({ fontFamily: fontFamily as FontFamily }),
  setBorderRadius: (borderRadius) => set({ borderRadius: borderRadius as BorderRadius }),

  applyThemeConfig: (config) =>
    set((state) => ({
      themeId: (config.themeId ?? state.themeId) as ThemeId,
      layoutId: (config.layoutId ?? state.layoutId) as LayoutId,
      headerStyle: (config.headerStyle ?? state.headerStyle) as HeaderStyle,
      footerStyle: (config.footerStyle ?? state.footerStyle) as FooterStyle,
      categoryStyle: (config.categoryStyle ?? state.categoryStyle) as CategoryStyle,
      fontFamily: (config.fontFamily ?? state.fontFamily) as FontFamily,
      borderRadius: (config.borderRadius ?? state.borderRadius) as BorderRadius,
      configured: config.configured !== undefined ? config.configured : state.configured,
      published: config.published !== undefined ? config.published : state.published,
      activeStoreSlug: config.storeSlug !== undefined ? config.storeSlug : state.activeStoreSlug,
    })),

  resetToDefault: () =>
    set({
      ...DEFAULT_THEME_CONFIG,
      configured: false,
      published: false,
    }),

  getTheme: () => {
    const state = get();
    return themePresetsList.find((t) => t.id === state.themeId) || themePresetsList.find((t) => t.id === "monochrome-neutral") || themePresetsList[0];
  },

  getLayout: () => {
    const state = get();
    return layoutPresetsList.find((l) => l.id === state.layoutId) || layoutPresetsList[0];
  },

  getHeader: () => {
    const state = get();
    return headerPresetsList.find((h) => h.id === state.headerStyle) || headerPresetsList[0];
  },

  getFooter: () => {
    const state = get();
    return footerPresetsList.find((f) => f.id === state.footerStyle) || footerPresetsList[0];
  },

  getCategory: () => {
    const state = get();
    return categoryPresetsList.find((c) => c.id === state.categoryStyle) || categoryPresetsList[0];
  },
}));
