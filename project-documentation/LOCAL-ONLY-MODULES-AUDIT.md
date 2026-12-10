# Audit: Local-Only vs. API-Connected Modules

This report identifies every module and feature in the codebase that **does not connect to a backend API** (works only in browser state/`localStorage`/`setTimeout`), **partially relies on local state**, or is **fully API-connected**.

---

## 1. Modules Working ONLY Locally (No Backend Save/Submit API)

| Module / Feature | File(s) | How It Currently Works | Missing API Integration |
|---|---|---|---|
| **Theme Customizer Settings** (`colors`, `layout`, `header`, `footer`, `categories`, `typography`) | `app/_zustand/themeStore.ts`<br/>`app/(dashboard)/admin/theme/colors/page.tsx`<br/>`app/(dashboard)/admin/theme/layout/page.tsx`<br/>`app/(dashboard)/admin/theme/header/page.tsx`<br/>`app/(dashboard)/admin/theme/footer/page.tsx`<br/>`app/(dashboard)/admin/theme/categories/page.tsx`<br/>`app/(dashboard)/admin/theme/typography/page.tsx`<br/>`app/(dashboard)/admin/theme/page.tsx`<br/>`app/(dashboard)/admin/theme/preview/page.tsx`<br/>`app/preview/page.tsx` | All theme selections (`setThemeId`, `setLayoutId`, `setHeaderStyle`, `setFooterStyle`, `setCategoryStyle`, `setFontFamily`, `setBorderRadius`, `resetToDefault`) are persisted **only in browser `localStorage`** under key `zoho-theme-config`.<br/>*(Note: `theme/page.tsx`, `theme/preview/page.tsx`, and `app/preview/page.tsx` only call `GET /items` and `GET /categories` to display sample catalog items; saving the theme itself makes **zero** API calls.)* | No `PUT`/`POST` API call to save or publish the seller's theme to the OFBiz backend (so changes are lost across devices/browsers). |
| **Landing Page Contact Form** | `components/landing/ContactSection.tsx` | `handleContactSubmit()` (lines 21–29) uses `setTimeout(..., 700)` and shows a toast `"Thank you! Our enterprise solutions team will reach out promptly."` without sending any network request. | No `POST` contact/lead submission API. |
| **Newsletter Subscription Form** | `components/Newsletter.tsx` | `<form className="...">` (lines 25–45) has **no `onSubmit` handler** and does not call any API when submitted. | No `POST` newsletter subscription API. |

---

## 2. Partially Local / Conditionally API-Connected Modules

| Module | File(s) | Local Behavior | API Behavior |
|---|---|---|---|
| **Wishlist** | `app/_zustand/wishlistStore.ts`<br/>`components/modules/wishlist/index.tsx`<br/>`components/Header.tsx` | `useWishlistStore` is in-memory only (not persisted in `localStorage`/`sessionStorage`). | Calls `GET /users/email/{email}` and `GET /wishlist/{id}` **only** when `session?.user?.email` exists from NextAuth. If a customer logs in without a NextAuth email session, wishlist sync does not run. |
| **Customer Profile (`/profile`)** | `app/profile/page.tsx` | Displays `username`, `email`, and `userLoginId` from `useSession()` or `localStorage.userLoginId` (no profile edit/fetch API). | Calls `shippingApi.getShippingAddresses()` (`GET /getShippingAddress` or `/storefront/{storeSlug}/shipping-address`) to load saved addresses. |
| **Shopping Cart** | `app/_zustand/store.ts`<br/>`components/modules/cart/index.tsx`<br/>`lib/cartApi.ts` | Persists cart items locally in `sessionStorage` (`products-storage`) for instant UI updates and multi-tenant isolation. | Syncs with `GET`/`POST /storefront/{storeSlug}/cart` (or `/cart`) whenever authenticated. |

---

## 3. Fully API-Connected Modules (Verified)

All of the following modules connect directly to `https://192.168.1.42:8443/rest/` (via `/rest/*` in browser):

- **Customer Auth & Password Reset**: `/login`, `/register`, `/forgot-password` (`POST /auth/login`, `/auth/signup`, `/password/forgot`, `/password/reset`)
- **Seller Auth**: `/admin/login`, `/admin/register` (`POST /auth/seller/login`, `/auth/signup`)
- **Multi-Tenant Storefront**: `/{storeSlug}/*` (`GET /storefront/{storeSlug}`, `/sellers/{storeSlug}`, `/banners`, `/categories`, `/collections`, `/products`)
- **Shop, Product Detail & Search**: `/shop`, `/product/[slug]`, `/search` (`GET /items`, `/items/{id}`, `/products/by-category`, `/categories`)
- **Checkout & Orders**: `/checkout`, `/orders`, `/order-success/[orderId]` (`GET /storefront/{storeSlug}/checkout`, `POST /shipping-address`, `POST /placedorder`, `GET /order-success/{orderId}`, `GET /orders`)
- **Admin Dashboard, Products, Categories, Collections, Banners, Orders, Bulk Upload, Zoho Sync, Users, Merchants, Seller Profile, Notifications**: All call their respective `/rest/*` endpoints via `apiClient`, `itemsApi`, `collectionApi`, `bannerApi`, `zohoApi`, and `notificationApi`.
