# 08. Data Flow

## 1. End-to-End Data Movement

Data flows across four distinct layers:
1. **UI Components & Pages** (`app/`, `components/`)
2. **Client State & Context** (`app/_zustand/*`, `context/StoreContext.tsx`, `lib/authManager.ts`)
3. **Transport & Proxy Layer** (`lib/api.ts` → `/rest/[...path]/route.ts`)
4. **Authoritative Backend & External Services** (`https://192.168.1.42:8443/rest/` ↔ Zoho Commerce)

---

## 2. State Management Architecture

```mermaid
graph LR
    subgraph Zustand["Zustand Stores (app/_zustand/)"]
        Cart["useProductStore (store.ts)<br/>Persisted: sessionStorage ('products-storage')<br/>Multi-tenant cart items by storeSlug"]
        Wish["useWishlistStore (wishlistStore.ts)<br/>In-memory wishlist & wishQuantity"]
        Theme["useThemeStore (themeStore.ts)<br/>Persisted: localStorage ('zoho-theme-config')<br/>Colors, Layout, Header, Footer, Category, Typography"]
        Notif["useNotificationStore (notificationStore.ts)<br/>In-memory notifications, unreadCount, filters"]
        Pag["usePaginationStore (paginationStore.ts)<br/>Current catalog page"]
        Sort["useSortStore (sortStore.ts)<br/>Catalog sortBy mode"]
    end

    subgraph ReactCtx["React Context & Session"]
        StoreCtx["StoreRootProvider (context/StoreContext.tsx)<br/>In-memory Map cache per storeSlug"]
        NextAuth["NextAuth SessionProvider<br/>Customer JWT Cookie"]
        LocalAuth["authManager.ts<br/>localStorage: seller_* & access_token"]
    end

    Cart -->|"CartElement, CartModule, CheckoutModule"| UI["UI Components"]
    Wish -->|"HeartElement, WishlistModule, ProductItem"| UI
    Theme -->|"ThemeApplier, Header, Admin Theme Studio"| UI
    Notif -->|"NotificationBell, /notifications"| UI
    StoreCtx -->|"Header, Storefront, StoreUrl Builders"| UI
    LocalAuth -->|"AdminLayout, apiClient"| UI
    NextAuth -->|"HeaderUserMenu, CartModule, CheckoutModule"| UI
```
*(Source: [diagrams/state-management.mmd](./diagrams/state-management.mmd))*

---

## 3. Caching & Normalization Layers

1. **SSR Request Deduplication & TTL Cache (`lib/storefrontApi.ts`)**:
   - Uses React `cache()` for per-request deduplication in Server Components.
   - Uses `apiMemoryCache` (`Map`, max 500 entries, **60s TTL** for storefronts/products/themes, **120s TTL** for `/sellers`) to reduce redundant backend calls.
2. **Product Normalization (`normalizeProduct` & `deduplicateProducts`)**:
   - Normalizes heterogeneous OFBiz and Zoho item shapes (`id`, `productId`, `sku`, `title`/`name`, `price`/`rate`, `mainImage`/`imageUrl`, `inStock`/`stock_on_hand`, `category`) into a uniform `NormalizedProduct`.
3. **Banner Normalization (`normalizeBanner` in `lib/bannerApi.ts`)**:
   - Normalizes `bannerId`, `title`, `subtitle`, `imageUrl`, `linkUrl`, `buttonText`, `sequence`, and `active`, sorted ascending by `sequence`.
4. **Client Storefront Cache (`context/StoreContext.tsx`)**:
   - `storeCache` (`Map<string, StoreCacheData>`) caches `storeName`, `theme`, `layout`, `navigation`, `categories`, `collections`, `products`, and `banners` per `storeSlug` across client-side navigations to prevent layout shifts.

---

## 4. Multi-Tenant Cart Isolation (`app/_zustand/store.ts`)

`useProductStore` persists to `sessionStorage` under key `products-storage`:
- Each `ProductInCart` carries an optional `storeSlug`.
- `getStoreProducts(storeSlug)`, `getStoreTotal(storeSlug)`, and `getStoreQuantity(storeSlug)` filter cart items to the active tenant without wiping items belonging to other stores.
- `setCartItems(items, storeSlug)` replaces only the target store's items while preserving `otherStoreItems`.
- `clearStoreCart(storeSlug)` clears only the checked-out store's items after order placement.

---

## Related Sections
- [03. System Architecture](./03-system-architecture.md)
- [07. API Documentation](./07-api-documentation.md)
- [06. State Management Module](./06-module-documentation/19-state-management.md)
