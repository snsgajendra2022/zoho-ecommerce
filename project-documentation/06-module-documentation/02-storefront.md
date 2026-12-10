# Module 02: Multi-Tenant Storefront (`/{storeSlug}`)

## 1. Introduction & Purpose
The **Multi-Tenant Storefront** module gives every verified seller an isolated, branded e-commerce storefront at `/{storeSlug}` (for example `/kartikk`) with store-specific banners, categories, collections, products, cart, checkout, and order confirmation.

- **Location**: `app/[storeSlug]/page.tsx`, `app/[storeSlug]/category/[categorySlug]/page.tsx`, `app/[storeSlug]/collections/[collectionSlug]/page.tsx`, `context/StoreContext.tsx`, `lib/storefrontApi.ts`, `lib/storeUrl.ts`

---

## 2. Important Files & Responsibilities

| File | Responsibility |
|---|---|
| `app/[storeSlug]/page.tsx` | SSR storefront homepage (`revalidate = 30`); fetches store, banners, categories, collections, products |
| `context/StoreContext.tsx` | `StoreRootProvider` & `StoreProvider`; caches storefront state in-memory per `storeSlug` |
| `lib/storefrontApi.ts` | `getStorefront()`, `getSellerDetails()`, `getStoreBanners()`, `deduplicateProducts()` |
| `lib/storeUrl.ts` | `RESERVED_SLUGS` guard (`isReservedSlug`) & tenant URL builders (`buildStoreUrl`, `buildProductUrl`, etc.) |
| `components/StoreBannerCarousel.tsx` | Renders store promotional banners sorted by `sequence` |
| `components/Header.tsx` | Adapts logo, home link (`/{storeSlug}`), and category navigation to the active store |

---

## 3. Step-by-Step Working Flow

1. **Slug Validation**: `app/[storeSlug]/page.tsx` checks `isReservedSlug(storeSlug)`. Reserved slugs return `notFound()`.
2. **Backend Fetch**: Calls `getStorefront(storeSlug)` (`GET /storefront/{storeSlug}`) and falls back to `getSellerDetails(storeSlug)` (`GET /sellers/{storeSlug}`) if needed.
3. **Active Status Check**: If `store.status` exists and is not `ACTIVE`, `notFound()` is returned.
4. **Product Deduplication**: Combines `featuredProducts`, `latestProducts`, and `products` via `deduplicateProducts()`.
5. **Search Filtering**: Supports `?search=...` query parameter on `/{storeSlug}` to filter store products.
6. **Sticky Header**: `components/Header.tsx` measures header height via `ResizeObserver` for zero layout shift and fixes the header (`position: fixed; top: 0`) when `scrollY > 80` (restoring at `scrollY <= 10`).

### Screenshots
![Merchant Storefront](../screenshots/storefront-home.png)
*Figure: Storefront homepage (`/{storeSlug}`) showing merchant branding, banners, categories, and product grid.*

![Fixed Header on Scroll](../screenshots/header-fixed-scroll.png)
*Figure: Storefront header locked at the top of the viewport after scrolling past 80px.*

![Mobile Menu Open](../screenshots/mobile-menu-open.png)
*Figure: Responsive mobile navigation drawer at 390px viewport width.*

### Tester Verification Checklist
- [ ] Visit an active `/{storeSlug}` and verify store name, banners, categories, and products load.
- [ ] Visit an invalid/non-existent slug (e.g. `/nonexistent-store-xyz`) and verify 404 is returned.
- [ ] Scroll down > 80px and confirm header fixes smoothly without content jumping; scroll back to top (`<= 10px`) and confirm it restores.
- [ ] Click category and collection links and verify URLs remain scoped to `/{storeSlug}/category/...` and `/{storeSlug}/collections/...`.
