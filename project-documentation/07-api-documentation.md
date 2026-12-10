# 07. API Documentation

## 1. API Base URL & Proxy Configuration

| Environment | Base URL | Mechanism |
|---|---|---|
| **Authoritative Backend** | `https://192.168.1.42:8443/rest/` | Apache OFBiz REST API (configured via `REST_API_URL` & `NEXT_PUBLIC_REST_API_URL` in `.env` and `next.config.mjs`) |
| **Client Browser** | `/rest/...` | Routed through Next.js catch-all proxy `app/rest/[...path]/route.ts` to bypass CORS & self-signed SSL certificates |
| **Server Side (SSR / Route Handlers)** | `https://192.168.1.42:8443/rest/` | Direct HTTPS calls using `REST_API_URL` (`lib/config.ts`, `lib/server-config.ts`) |

### Proxy Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser Component
    participant AC as apiClient (lib/api.ts)
    participant RP as /rest/[...path]/route.ts
    participant OFB as OFBiz Backend<br/>https://192.168.1.42:8443/rest

    B->>AC: apiClient.get("/storefront/kartikk") or apiClient.post(...)
    AC->>AC: Detect browser env -> rewrite to /rest/...
    AC->>AC: Attach Bearer token (seller_access_token or access_token)
    AC->>RP: fetch("/rest/storefront/kartikk", { signal: 15s timeout })

    RP->>RP: Rewrite /rest/profile -> sellers/profile
    alt Request has Authorization header
        RP->>RP: Forward client Authorization header
    else Customer-scope or Auth endpoint
        RP->>RP: Do NOT attach admin fallback token
    else Public / Admin endpoint without client token
        RP->>OFB: POST /auth/token (Basic OFBIZ_USER:OFBIZ_PASSWORD)
        OFB-->>RP: Cached 25m OFBiz Admin Bearer Token
    end

    RP->>OFB: HTTPS Request (httpsAgent rejectUnauthorized: false, 45s timeout)
    OFB-->>RP: Raw response (gzip/deflate/br/json)
    RP->>RP: Decompress body & attach CORS headers
    RP-->>AC: NextResponse.json (status, data)

    alt status === 401 and redirectOn401 !== false
        AC->>AC: handleSellerUnauthorized() or handleCustomerUnauthorized()
        AC-->>B: Clear session & redirect to /admin/login or /login?expired=true
    else Success or handled error
        AC-->>B: Return Response object
    end
```
*(Source: [diagrams/api-proxy-sequence.mmd](./diagrams/api-proxy-sequence.mmd))*

---

## 2. Authentication & Password APIs

| Endpoint | Method | Auth | Request Payload | Caller / Module |
|---|---|---|---|---|
| `/auth/login` | `POST` | None | `{ username, userLoginId, email, password, firstName, lastName }` | `app/login/page.tsx`, `lib/auth.ts` |
| `/auth/signup` | `POST` | None | `{ email, password, username, userLoginId, firstName, lastName, name, storeName? }` | `app/register/page.tsx`, `app/(dashboard)/admin/register/page.tsx` |
| `/auth/seller/login` | `POST` | None | `{ username, userLoginId, email?, password }` (fallback `/auth/login`) | `app/(dashboard)/admin/login/page.tsx` |
| `/auth/seller/signup` | `POST` | None | Fallback if `/auth/signup` returns 404 | `app/(dashboard)/admin/register/page.tsx` |
| `/auth/logout` | `POST` | Customer Bearer | `{ userLoginId, access_token }` | `lib/api.ts` (`authLogout`) |
| `/password/forgot` | `POST` | None | `{ userLoginId, email }` | `app/forgot-password/page.tsx` |
| `/password/reset` | `POST` | None | `{ token, newPassword, newPasswordVerify }` | `app/forgot-password/page.tsx` |

---

## 3. Multi-Tenant Storefront & Commerce APIs (`lib/storefrontApi.ts`)

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/sellers` | `GET` | Public / Proxy | List all sellers (`data.sellers`) |
| `/sellers/{storeSlug}` | `GET` | Public / Proxy | Seller details + catalog products |
| `/sellers/profile` | `GET` / `PUT` | Seller Bearer | Seller profile (also aliased via `/rest/profile`) |
| `/storefront/{storeSlug}` | `GET` | Public | Full storefront package (`store`, `theme`, `layout`, `navigation`, `categories`, `collections`, `products`) |
| `/storefront/{storeSlug}/products` | `GET` | Public | Store-scoped products |
| `/storefront/{storeSlug}/products/{productSlug}` | `GET` | Public | Single product in store context |
| `/storefront/{storeSlug}/categories` | `GET` | Public | Store-scoped categories |
| `/storefront/{storeSlug}/categories/{categorySlug}` | `GET` | Public | Category & filtered store products |
| `/storefront/{storeSlug}/collections` | `GET` | Public | Store-scoped collections |
| `/storefront/{storeSlug}/collections/{collectionSlug}` | `GET` | Public | Collection & filtered store products |
| `/storefront/{storeSlug}/banners` | `GET` | Public | Storefront hero banners |
| `/storefront/{storeSlug}/theme` | `GET` | Public | Published store theme |
| `/storefront/{storeSlug}/layout` | `GET` | Public | Published store layout |
| `/storefront/{storeSlug}/cart` | `GET` | Customer Bearer | Fetch customer's store-scoped cart |
| `/storefront/{storeSlug}/cart` | `POST` | Customer Bearer | `{ productId, quantity }` (`quantity: 0` removes item) |
| `/storefront/{storeSlug}/checkout` | `GET` | Customer Bearer | Checkout summary & saved addresses |
| `/storefront/{storeSlug}/shipping-address` | `GET` | Customer Bearer | List customer shipping addresses for store |
| `/storefront/{storeSlug}/shipping-address` | `POST` | Customer Bearer | `{ toName, name, phone, address1, address2, city, state, stateProvinceGeoId, postalCode, country, countryGeoId }` |
| `/storefront/{storeSlug}/placedorder` | `POST` | Customer Bearer | `{ addressId, notes, orderNote, name, email, customerName }` |
| `/storefront/{storeSlug}/order-success/{orderId}` | `GET` | Customer Bearer | Order confirmation receipt |

---

## 4. Catalog, Cart & Legacy Commerce APIs

| Endpoint | Method | Auth | Parameters / Payload | Caller |
|---|---|---|---|---|
| `/items` | `GET` | Bearer / Proxy | `?viewSize=20&viewIndex=0&keyword=&organizationId=` | `lib/itemsApi.ts`, Admin Products, Dashboard |
| `/items` | `POST` | Seller Bearer | `{ internalName, currencyUomId, productId, price, name, description, sku, productTypeId }` | `lib/itemsApi.ts`, Admin Products New |
| `/items/{productId}` | `GET` | Bearer / Proxy | `?productId=...&productI=...` | `lib/itemsApi.ts`, Edit Product |
| `/items/{productId}` | `PUT` | Seller Bearer | `{ internalName, currencyUomId, productId, price, name, description, productTypeId }` | `lib/itemsApi.ts`, Edit Product |
| `/products/by-category` | `GET` | Public / Proxy | `?input={"id":"...","categoryId":"..."}` | `lib/itemsApi.ts` |
| `/categories` | `GET` / `POST` | Seller Bearer | Category CRUD | Admin Categories, Dashboard |
| `/collections` | `GET` / `POST` | Seller Bearer | `{ name, description, handle, collectionName }` | `lib/collectionApi.ts` |
| `/collections/sync` | `POST` | Seller Bearer | `{ organizationId }` | `lib/collectionApi.ts`, `lib/zohoApi.ts` |
| `/cart` | `GET` / `POST` / `DELETE` | Customer Bearer | Legacy global cart fallback (`{ quantity, productId, price, name }`) | `lib/cartApi.ts` |
| `/getShippingAddress` | `GET` | Customer Bearer | Legacy global addresses | `lib/shippingApi.ts` |
| `/CreateShippingAddress` | `POST` | Customer Bearer | Legacy create address | `lib/shippingApi.ts` |
| `/orders` | `GET` | Bearer | Order listing | Admin Orders, Dashboard, Customer Orders |

---

## 5. Admin Banners & Zoho Commerce Sync APIs

| Endpoint | Method | Auth | Payload | Caller |
|---|---|---|---|---|
| `/admin/stores/{storeSlug}/banners` | `POST` | Seller Bearer | `{ title, subtitle, imageUrl, linkUrl, buttonText, sequence, active, tag }` | `lib/bannerApi.ts` |
| `/admin/stores/{storeSlug}/banners/{bannerId}` | `PUT` | Seller Bearer | Partial banner fields | `lib/bannerApi.ts` |
| `/admin/stores/{storeSlug}/banners/{bannerId}` | `DELETE` | Seller Bearer | — | `lib/bannerApi.ts` |
| `/zoho/status` | `GET` | Seller Bearer | — | Admin Dashboard, `/admin/zoho` |
| `/zoho/organizations` | `GET` | Seller Bearer | — | Admin Dashboard, `/admin/zoho` |
| `/zoho/categories/sync` | `POST` | Seller Bearer | `{ organizationId }` | `lib/zohoApi.ts` |
| `/zoho/products/sync` | `POST` | Seller Bearer | `{ organizationId }` | `lib/zohoApi.ts` |
| `/orders/sync` | `POST` | Seller Bearer | `{ organizationId }` | `lib/zohoApi.ts` |

---

## 6. Standard Response & Error Formats

- **Success**: HTTP `200` / `201` with `{ statusCode: 200 | 0, successMessage?: string, data: { ... } }` or direct payload.
- **Unauthorized (`401`)**: Triggers `handleSellerUnauthorized()` or `handleCustomerUnauthorized()` unless `redirectOn401: false` or endpoint is an auth route.
- **Network / Timeout (`503` / `502`)**: Client `apiClient` aborts after 15s and returns synthetic `503 Service unavailable`; proxy `app/rest/[...path]/route.ts` returns `502` on upstream socket failure.

---

## Related Sections
- [03. System Architecture](./03-system-architecture.md)
- [08. Data Flow](./08-data-flow.md)
- [11. Error Handling](./11-error-handling.md)
