# 04. Folder Structure

## 1. Root Directory Layout

| Path | Responsibility |
|---|---|
| `app/` | Next.js App Router pages, layouts, API route handlers, and Zustand stores |
| `components/` | Reusable UI components, landing page sections, auth layouts, and commerce modules |
| `context/` | React Context providers (`StoreContext.tsx` for multi-tenant store state) |
| `helpers/` | Browser/screen detection utilities (`is-browser.ts`, `is-small-screen.ts`) |
| `hooks/` | Custom React hooks (`useNotifications.ts`, `useSessionTimeout.ts`) |
| `lib/` | API clients, auth managers, config, sanitizers, and URL builders |
| `public/` | Static assets (`logo-panel-transparent.png`) |
| `types/` | TypeScript declarations (`next-auth.d.ts`, `notification.ts`) |
| `utils/` | Validation schemas, error handlers, category formatting, NextAuth `SessionProvider` |
| `middleware.ts` | Request routing middleware for `/cart` API rewrites and `/admin/*` |
| `next.config.mjs` | Image remote patterns, security headers, `REST_API_URL` env injection, and URL rewrites |
| `Providers.tsx` | Client toast notification wrapper (`react-hot-toast`) |

---

## 2. `app/` Routing Architecture

### 2.1 Public & Customer Routes
| Route | File | Description |
|---|---|---|
| `/` | `app/page.tsx` | SaaS Platform Landing Page |
| `/shop/[[...slug]]` | `app/shop/[[...slug]]/page.tsx` | Global product catalog with category, price, rating, stock filters & sorting |
| `/product/[productSlug]` | `app/product/[productSlug]/page.tsx` | Product detail page (gallery, specs, stock, Add to Cart, Buy Now) |
| `/search` | `app/search/page.tsx` | Keyword product search results |
| `/cart` | `app/cart/page.tsx` | Global shopping cart |
| `/wishlist` | `app/wishlist/page.tsx` | Customer wishlist |
| `/checkout` | `app/checkout/page.tsx` | Global checkout flow |
| `/checkout/success` | `app/checkout/success/page.tsx` | Global order confirmation |
| `/orders` | `app/orders/page.tsx` | Customer order history |
| `/profile` | `app/profile/page.tsx` | Customer profile |
| `/notifications` | `app/notifications/page.tsx` | Notification center |
| `/preview` | `app/preview/page.tsx` | Storefront preview wrapper |
| `/login` | `app/login/page.tsx` | Customer login |
| `/register` | `app/register/page.tsx` | Customer registration |
| `/forgot-password` | `app/forgot-password/page.tsx` | Two-step password reset |

### 2.2 Multi-Tenant Storefront Routes (`app/[storeSlug]/`)
| Route | File | Description |
|---|---|---|
| `/{storeSlug}` | `app/[storeSlug]/page.tsx` | Merchant storefront homepage (banners, categories, collections, products) |
| `/{storeSlug}/category/[categorySlug]` | `app/[storeSlug]/category/[categorySlug]/page.tsx` | Store-scoped category listing |
| `/{storeSlug}/collections/[collectionSlug]` | `app/[storeSlug]/collections/[collectionSlug]/page.tsx` | Store-scoped collection listing |
| `/{storeSlug}/product/[productSlug]` | `app/[storeSlug]/product/[productSlug]/page.tsx` | Store-scoped product detail page |
| `/{storeSlug}/cart` | `app/[storeSlug]/cart/page.tsx` | Store-scoped cart |
| `/{storeSlug}/checkout` | `app/[storeSlug]/checkout/page.tsx` | Store-scoped checkout |
| `/{storeSlug}/order-success` | `app/[storeSlug]/order-success/page.tsx` | Store-scoped order confirmation |
| `/{storeSlug}/order-success/[orderId]` | `app/[storeSlug]/order-success/[orderId]/page.tsx` | Store-scoped order receipt with ID |

### 2.3 Seller Admin Routes (`app/(dashboard)/admin/`)
| Route | File | Description |
|---|---|---|
| `/admin/login` | `app/(dashboard)/admin/login/page.tsx` | Seller login |
| `/admin/register` | `app/(dashboard)/admin/register/page.tsx` | Seller registration (redirects to `/admin/login`) |
| `/admin` | `app/(dashboard)/admin/page.tsx` | Admin dashboard overview (KPIs, quick actions, Zoho status) |
| `/admin/products` | `app/(dashboard)/admin/products/page.tsx` | Product catalog management |
| `/admin/products/new` | `app/(dashboard)/admin/products/new/page.tsx` | Create new product |
| `/admin/products/[id]` | `app/(dashboard)/admin/products/[id]/page.tsx` | Edit product |
| `/admin/bulk-upload` | `app/(dashboard)/admin/bulk-upload/page.tsx` | CSV bulk product upload & batch delete |
| `/admin/categories` | `app/(dashboard)/admin/categories/page.tsx` | Category listing |
| `/admin/categories/new` | `app/(dashboard)/admin/categories/new/page.tsx` | Create category |
| `/admin/categories/[id]` | `app/(dashboard)/admin/categories/[id]/page.tsx` | Edit category |
| `/admin/collections` | `app/(dashboard)/admin/collections/page.tsx` | Collection listing & sync |
| `/admin/collections/new` | `app/(dashboard)/admin/collections/new/page.tsx` | Create collection |
| `/admin/collections/[id]` | `app/(dashboard)/admin/collections/[id]/page.tsx` | Edit collection |
| `/admin/banners` | `app/(dashboard)/admin/banners/page.tsx` | Store promotional banner CRUD |
| `/admin/orders` | `app/(dashboard)/admin/orders/page.tsx` | Order management list |
| `/admin/orders/[id]` | `app/(dashboard)/admin/orders/[id]/page.tsx` | Order detail & status |
| `/admin/zoho` | `app/(dashboard)/admin/zoho/page.tsx` | Zoho Commerce integration & sync |
| `/admin/theme/*` | `app/(dashboard)/admin/theme/*/page.tsx` | Theme customizer hub (colors, layout, header, footer, categories, typography, preview) |
| `/admin/profile` | `app/(dashboard)/admin/profile/page.tsx` | Seller profile & store settings |
| `/admin/users` | `app/(dashboard)/admin/users/page.tsx` | User management |
| `/admin/merchant` | `app/(dashboard)/admin/merchant/page.tsx` | Merchant management |
| `/admin/settings` | `app/(dashboard)/admin/settings/page.tsx` | Admin settings |

### 2.4 API & Proxy Routes (`app/api/` & `app/rest/`)
- `app/rest/[...path]/route.ts`: Universal catch-all proxy to `REST_API_URL`.
- `app/api/auth/[...nextauth]/route.ts`: NextAuth handler.
- `app/api/*`: Specialized route handlers (`cart`, `categories`, `collections`, `items`, `orders`, `search`, `CreateShippingAddress`, `getShippingAddress`, `password/forgot`, `password/reset`, `zoho/*`).

---

## 3. `lib/` Service Modules

| File | Responsibility |
|---|---|
| `lib/api.ts` | Centralized `apiClient` (`get`, `post`, `put`, `patch`, `delete`), 401 handling, 15s abort timeout |
| `lib/authManager.ts` | Separate `seller_*` and customer `localStorage` session CRUD + custom DOM events |
| `lib/auth.ts` | `authOptions` for NextAuth (Credentials + Google + GitHub) |
| `lib/config.ts` / `lib/server-config.ts` | `REST_API_URL` environment configuration |
| `lib/storefrontApi.ts` | Multi-tenant storefront, product normalization, cart, checkout, shipping, order APIs + 60s memory cache |
| `lib/storeUrl.ts` | `RESERVED_SLUGS` and URL builders (`buildStoreUrl`, `buildProductUrl`, `buildCartUrl`, etc.) |
| `lib/itemsApi.ts` | Product/item CRUD (`GET /items`, `POST /items`, `PUT /items/:id`, `getProductsByCategory`) |
| `lib/cartApi.ts` | Store-scoped and legacy cart operations |
| `lib/shippingApi.ts` | Store-scoped and legacy shipping address operations |
| `lib/collectionApi.ts` | Collection CRUD and Zoho collection sync |
| `lib/bannerApi.ts` | Public and admin store banner CRUD + `resolveCurrentSellerSlug()` |
| `lib/zohoApi.ts` | Zoho Commerce sync helpers (`categories`, `products`, `collections`, `orders`) |
| `lib/notification-api.ts` | Notification fetch/mark-read/delete APIs |
| `lib/sanitize.ts` / `lib/form-sanitize.ts` | DOMPurify HTML & form input sanitization |

---

## Related Sections
- [03. System Architecture](./03-system-architecture.md)
- [06. Module Documentation](./06-module-documentation/)
- [07. API Documentation](./07-api-documentation.md)
