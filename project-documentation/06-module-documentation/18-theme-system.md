# Module 18: Theme Customizer System (`/admin/theme/*`)

## 1. Introduction & Purpose
Provides a live storefront theme studio allowing sellers to customize color palettes, storefront layouts, header styles, footer styles, category showcase styles, typography, and border radius with real-time preview.

- **Location**: `app/(dashboard)/admin/theme/*`, `app/_zustand/themeStore.ts`, `components/ThemeApplier.tsx`

---

## 2. Presets & Persistence (`app/_zustand/themeStore.ts`)
Persisted in `localStorage` under `zoho-theme-config`:
- **Color Palettes (`themePresetsList`)**: `monochrome-neutral`, `pure-white`, `slate-minimal`, `obsidian-dark`, `warm-sandstone`
- **Layouts (`layoutPresetsList`)**: `standard-grid`, `bento-showcase`, `minimal-catalog`
- **Headers (`headerPresetsList`)**: `standard-modern`, `minimal-floating`, `centered-luxury`
- **Footers (`footerPresetsList`)**: `multi-column-detailed`, `minimal-clean`, `centered-newsletter`
- **Categories (`categoryPresetsList`)**: `circle`, `bento`, `pill-scroll`, `card-grid`
- **Sub-routes**: `/admin/theme`, `/admin/theme/colors`, `/admin/theme/layout`, `/admin/theme/header`, `/admin/theme/footer`, `/admin/theme/categories`, `/admin/theme/typography`, `/admin/theme/preview`.

### Tester Verification Checklist
- [ ] Switch color preset (e.g. `obsidian-dark`) in `/admin/theme/colors` and verify `/admin/theme/preview` reflects the palette.
- [ ] Test **Reset to Default** (`resetToDefault()`) and verify `monochrome-neutral` is restored.
