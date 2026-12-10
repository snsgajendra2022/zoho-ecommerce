# 03. System Architecture

## 1. High-Level Architecture

The application follows a **Backend-for-Frontend (BFF) / Proxy-Backed SPA+SSR** architecture. Next.js serves both Server-Side Rendered (SSR) storefront pages and Client-Side Rendered (CSR) interactive modules, while delegating all persistence and business transactions to the Apache OFBiz REST API (`https://192.168.1.42:8443/rest/`).

```mermaid
graph TB
    subgraph Client["Client Browser (Next.js App Router + React 18)"]
        UI["UI Pages & Components<br/>(Landing, Storefront, Shop, Admin)"]
        Zustand["Zustand Stores<br/>(Cart, Wishlist, Theme, Notifications, Sort, Pagination)"]
        StoreCtx["StoreRootProvider<br/>(context/StoreContext.tsx)"]
        AuthMgr["AuthManager<br/>(lib/authManager.ts)<br/>localStorage / sessionStorage"]
        ApiClient["Centralized apiClient<br/>(lib/api.ts)"]
    end

    subgraph NextServer["Next.js 15 Server (Node.js)"]
        Middleware["Edge Middleware<br/>(middleware.ts)<br/>/cart JSON rewrite & /admin passthrough"]
        NextAuth["NextAuth.js<br/>(/api/auth/[...nextauth])<br/>Customer JWT Session"]
        RestProxy["Catch-All REST Proxy<br/>(app/rest/[...path]/route.ts)<br/>Self-signed TLS bypass + KeepAlive"]
        InternalAPI["Next.js API Route Handlers<br/>(app/api/*)"]
        SSR["React Server Components<br/>(app/[storeSlug]/page.tsx, etc.)"]
    end

    subgraph Backend["External Backend Services"]
        OFBiz["Apache OFBiz REST Backend<br/>https://192.168.1.42:8443/rest/"]
        Zoho["Zoho Commerce API<br/>(Products, Categories, Collections, Orders, Orgs)"]
    end

    UI --> Zustand
    UI --> StoreCtx
    UI --> ApiClient
    ApiClient --> AuthMgr
    ApiClient -->|"Browser: /rest/*"| RestProxy
    UI -->|"Customer OAuth / Credentials"| NextAuth
    SSR -->|"Server: direct HTTPS"| OFBiz
    Middleware --> InternalAPI
    NextAuth -->|"POST /auth/login"| OFBiz
    RestProxy -->|"HTTPS (rejectUnauthorized: false)"| OFBiz
    InternalAPI --> OFBiz
    OFBiz <-->|"Sync & OAuth"| Zoho
```
*(Source: [diagrams/system-architecture.mmd](./diagrams/system-architecture.mmd))*

---

## 2. Architectural Layers

### 2.1 Root Layout & Global Providers (`app/layout.tsx`)
Every route is wrapped in `RootLayout`, which:
1. Fetches the server-side customer session via `getServerSession(authOptions)`.
2. Wraps children in:
   - `SessionProvider` (`utils/SessionProvider.tsx`) — NextAuth context.
   - `StoreRootProvider` (`context/StoreContext.tsx`) — Multi-tenant store context & in-memory cache.
   - `SessionTimeoutWrapper` (`components/SessionTimeoutWrapper.tsx`) — Client session timeout monitoring.
   - `Header` (`components/Header.tsx`) — Dynamic storefront header (hidden on `/`, `/admin/*`, `/preview/*`, `/login`, `/register`).
   - `Providers` (`Providers.tsx`) — `react-hot-toast` `<Toaster />`.
   - `Footer` (`components/Footer.tsx`) — Storefront footer.

### 2.2 Middleware (`middleware.ts`)
Runs on `/admin/:path*` and `/cart`:
- **`/cart` JSON Rewrite**: If a request to `/cart` is non-`GET` or has `Accept: application/json` / `Content-Type: application/json`, middleware rewrites it to `/api/cart`. Browser `GET /cart` page navigations proceed normally to `app/cart/page.tsx`.
- **`/admin/:path*`**: Passes through directly; authentication is enforced client-side by `app/(dashboard)/admin/layout.tsx` using `localStorage` (`seller_access_token`).

### 2.3 Catch-All REST Proxy (`app/rest/[...path]/route.ts`)
Solves browser CORS and self-signed SSL certificate issues when communicating with `https://192.168.1.42:8443/rest/`:
- Uses Node `https.Agent({ keepAlive: true, rejectUnauthorized: false, maxSockets: 100 })`.
- Timeout: `45000ms` (45 seconds) on proxy, `15000ms` (15 seconds) on client `apiClient`.
- Decompresses `gzip`, `deflate`, and `br` responses.
- **Auto-Auth Fallback**: For non-customer-scope and non-auth endpoints lacking an incoming `Authorization` header, the proxy automatically fetches and caches (for 25 minutes) an OFBiz admin token via `POST /auth/token` using `OFBIZ_USER` / `OFBIZ_PASSWORD`.
- **Path Alias**: `/rest/profile` is mapped to `sellers/profile` on the backend.

### 2.4 Multi-Tenant Store Resolution (`lib/storeUrl.ts` & `context/StoreContext.tsx`)
- `RESERVED_SLUGS` defines all platform routes (`admin`, `api`, `rest`, `login`, `register`, `cart`, `checkout`, `shop`, `product`, `wishlist`, `orders`, `profile`, `search`, etc.).
- Any top-level path segment not in `RESERVED_SLUGS` is treated as a `storeSlug` and routed to `app/[storeSlug]/...`.
- `StoreRootProvider` caches storefront metadata, theme, layout, navigation, categories, collections, products, and banners in an in-memory `Map<string, StoreCacheData>` across client navigations.

---

## 3. Application Working Flow

```mermaid
flowchart TD
    Start([User Visits Application]) --> RouteCheck{Route Type?}

    RouteCheck -->|"/"| Landing["Platform Landing Page<br/>(components/LandingPage.tsx)"]
    RouteCheck -->|"/shop, /product, /search"| GlobalCatalog["Global Storefront Catalog"]
    RouteCheck -->|"/{storeSlug}/*"| ReservedCheck{isReservedSlug?}
    RouteCheck -->|"/login, /register, /forgot-password"| CustomerAuth["Customer Auth Flow"]
    RouteCheck -->|"/admin/*"| AdminGuard{isSellerAuthenticated?}

    ReservedCheck -->|No| TenantStore["Multi-Tenant Storefront<br/>(GET /storefront/{storeSlug})"]
    ReservedCheck -->|Yes| DedicatedRoute["Dedicated App Route<br/>(/cart, /checkout, /wishlist, /orders, /profile)"]

    TenantStore --> TenantStatus{Store ACTIVE?}
    TenantStatus -->|No| NotFound["404 Not Found"]
    TenantStatus -->|Yes| RenderStore["Render Dynamic Storefront<br/>(Banners, Categories, Collections, Products)"]

    RenderStore --> ShopActions["Browse / Search / Add to Cart / Wishlist"]
    GlobalCatalog --> ShopActions

    ShopActions --> CartPage["Cart Page (/cart or /{storeSlug}/cart)"]
    CartPage --> AuthCheckCart{Customer Logged In?}
    AuthCheckCart -->|No| CustomerAuth
    AuthCheckCart -->|Yes| CheckoutPage["Checkout (/checkout or /{storeSlug}/checkout)"]
    CheckoutPage --> PlaceOrder["POST /storefront/{storeSlug}/placedorder"]
    PlaceOrder --> OrderSuccess["Order Success Page<br/>(/order-success/{orderId})"]

    AdminGuard -->|No & Not Auth Route| RedirectSellerLogin["Redirect to /admin/login?redirect=..."]
    AdminGuard -->|Yes or /admin/login or /admin/register| AdminModule["Seller Admin Portal<br/>(Dashboard, Products, Categories, Orders,<br/>Banners, Collections, Zoho, Theme, Bulk Upload)"]
```
*(Source: [diagrams/application-flow.mmd](./diagrams/application-flow.mmd))*

---

## Related Sections
- [04. Folder Structure](./04-folder-structure.md)
- [07. API Documentation](./07-api-documentation.md)
- [08. Data Flow](./08-data-flow.md)
