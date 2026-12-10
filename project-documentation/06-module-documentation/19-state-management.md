# Module 19: State Management & Seller Settings

## 1. Zustand Stores (`app/_zustand/`)

| Store File | Hook | Storage | Responsibility |
|---|---|---|---|
| `store.ts` | `useProductStore` | `sessionStorage` (`products-storage`) | Multi-tenant cart items (`storeSlug`-scoped), quantities, totals |
| `wishlistStore.ts` | `useWishlistStore` | In-memory | Wishlist items & `wishQuantity` |
| `themeStore.ts` | `useThemeStore` | `localStorage` (`zoho-theme-config`) | Theme presets, layout, header/footer/category styles |
| `notificationStore.ts` | `useNotificationStore` | In-memory | Notifications list, `unreadCount`, filters, selection |
| `paginationStore.ts` | `usePaginationStore` | In-memory | Catalog `page` state |
| `sortStore.ts` | `useSortStore` | In-memory | Catalog `sortBy` mode |

## 2. Seller Profile, Users & Merchants (`/admin/profile`, `/admin/users`, `/admin/merchant`)
- `/admin/profile`: Manages seller store details (`/rest/profile` → `sellers/profile`) and links to the live public storefront `/{seller_slug}`.
- `/admin/users`: Lists and manages platform/store users (`/rest/users`).
- `/admin/merchant`: Manages merchant records (`/rest/sellers`).
