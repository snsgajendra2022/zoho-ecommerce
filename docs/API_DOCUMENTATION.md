# Comprehensive API Documentation

> **Project:** Zoho Ecommerce & Multi-Seller Platform  
> **Source Code Audit Date:** October 31, 2026  
> **Status:** Static Code Audit & Discovery Report  
> **Authoritative REST Backend:** `https://192.168.1.42:8443/rest`

---

## Table of Contents

1. [API Summary Table](#api-summary-table)
2. [Configuration / Base URLs](#1-configuration--base-urls)
3. [Public Storefront APIs](#2-public-storefront-apis)
4. [Seller APIs](#3-seller-apis)
5. [Seller Authentication APIs](#4-seller-authentication-apis)
6. [Customer Authentication APIs](#5-customer-authentication-apis)
7. [Product APIs](#6-product-apis)
8. [Category APIs](#7-category-apis)
9. [Collection APIs](#8-collection-apis)
10. [Cart APIs](#9-cart-apis)
11. [Wishlist APIs](#10-wishlist-apis)
12. [Shipping Address APIs](#11-shipping-address-apis)
13. [Checkout APIs](#12-checkout-apis)
14. [Payment APIs](#13-payment-apis)
15. [Order APIs](#14-order-apis)
16. [Customer Profile & User APIs](#15-customer-profile--user-apis)
17. [Zoho Integration APIs](#16-zoho-integration-apis)
18. [Theme APIs](#17-theme-apis)
19. [Layout APIs](#18-layout-apis)
20. [Navigation APIs](#19-navigation-apis)
21. [Media & Image Upload APIs](#20-media--image-upload-apis)
22. [Domain APIs](#21-domain-apis)
23. [Admin Management APIs](#22-admin-management-apis)
24. [Notification APIs](#23-notification-apis)
25. [Internal / Proxy APIs](#24-internal--proxy-apis)
26. [Hardcoded API URLs Found](#hardcoded-api-urls-found)
27. [API Authentication Matrix](#api-authentication-matrix)
28. [API Error Handling Matrix](#api-error-handling-matrix)
29. [API Usage Map](#api-usage-map)
30. [Duplicate API Detection](#duplicate-api-detection)
31. [Unused API Detection](#unused-api-detection)
32. [Commented / Legacy API Calls](#commented--legacy-api-calls)
33. [Complete Endpoint Inventory](#complete-endpoint-inventory)
34. [API Dependency Flow](#api-dependency-flow)

---

## API Summary Table

| # | Module | Method | Endpoint | Auth | Used By | Status |
|---|---|---|---|---|---|---|
| 1 | Storefront | GET | `/storefront/{storeSlug}` | Public | `lib/storefrontApi.ts`, `app/[storeSlug]/page.tsx`, `context/StoreContext.tsx` | ACTIVE |
| 2 | Storefront | GET | `/storefront/{storeSlug}/products` | Public | `lib/storefrontApi.ts` (`getStoreProducts`) | REFERENCED |
| 3 | Storefront | GET | `/storefront/{storeSlug}/products/{productSlug}` | Public | `lib/storefrontApi.ts` (`getStoreProduct`), `app/[storeSlug]/product/[productSlug]/page.tsx` | ACTIVE |
| 4 | Storefront | GET | `/storefront/{storeSlug}/categories` | Public | `lib/storefrontApi.ts` (`getStoreCategories`) | REFERENCED |
| 5 | Storefront | GET | `/storefront/{storeSlug}/categories/{categorySlug}` | Public | `lib/storefrontApi.ts` (`getStoreCategory`), `app/[storeSlug]/category/[categorySlug]/page.tsx` | ACTIVE |
| 6 | Storefront | GET | `/storefront/{storeSlug}/collections` | Public | `lib/storefrontApi.ts` (`getStoreCollections`) | REFERENCED |
| 7 | Storefront | GET | `/storefront/{storeSlug}/collections/{collectionSlug}` | Public | `lib/storefrontApi.ts` (`getStoreCollection`), `app/[storeSlug]/collections/[collectionSlug]/page.tsx` | ACTIVE |
| 8 | Storefront | GET | `/storefront/{storeSlug}/theme` | Public | `lib/storefrontApi.ts` (`getStoreTheme`) | REFERENCED |
| 9 | Storefront | GET | `/storefront/{storeSlug}/layout` | Public | `lib/storefrontApi.ts` (`getStoreLayout`) | REFERENCED |
| 10 | Seller | GET | `/sellers` | Public / Seller | `lib/storefrontApi.ts` (`getAllSellers`), `app/(dashboard)/admin/login/page.tsx`, `app/(dashboard)/admin/profile/page.tsx` | ACTIVE |
| 11 | Seller | GET | `/sellers/{storeSlug}` | Public / Seller | `lib/storefrontApi.ts` (`getSellerDetails`), `app/[storeSlug]/page.tsx`, `app/(dashboard)/admin/profile/page.tsx` | ACTIVE |
| 12 | Seller Profile | POST | `/sellers/profile` | Seller | `app/(dashboard)/admin/profile/page.tsx` (`handleSaveChanges`) | ACTIVE |
| 13 | Seller Auth | POST | `/auth/seller/login` | Public | `app/(dashboard)/admin/login/page.tsx`, `server/routes/auth.js` | ACTIVE |
| 14 | Seller Auth | POST | `/auth/seller/signup` | Public | `app/(dashboard)/admin/register/page.tsx`, `server/routes/auth.js` | ACTIVE |
| 15 | System Auth | POST | `/auth/token` | Basic Auth | `app/rest/[...path]/route.ts`, `app/api/cart/route.ts`, `server/routes/zoho.js` | ACTIVE |
| 16 | Customer Auth | POST | `/auth/login` | Public | `app/login/page.tsx`, `lib/auth.ts`, `server/routes/auth.js` | ACTIVE |
| 17 | Customer Auth | POST | `/auth/signup` | Public | `app/register/page.tsx`, `server/routes/auth.js` | ACTIVE |
| 18 | Customer Auth | POST | `/auth/logout` | Customer | `lib/api.ts` (`authLogout`), `server/routes/auth.js` | ACTIVE |
| 19 | Customer Auth | POST | `/api/register` | Public | `app/api/register/route.ts` (Prisma Local) | REFERENCED |
| 20 | Customer Auth | POST | `/password/forgot` | Public | `app/api/password/forgot/route.ts` | ACTIVE |
| 21 | Customer Auth | POST | `/password/reset` | Public | `app/api/password/reset/route.ts` | ACTIVE |
| 22 | Catalog | GET | `/items` | Public / System | `lib/itemsApi.ts` (`getItems`), `components/DashboardProductTable.tsx`, `components/Products.tsx` | ACTIVE |
| 23 | Catalog | GET | `/items/{productId}` | Public | `lib/itemsApi.ts` (`getItemById`), `app/product/[productSlug]/page.tsx`, `admin/products/[id]/page.tsx` | ACTIVE |
| 24 | Catalog | POST | `/items` | Seller / Admin | `lib/itemsApi.ts` (`createItem`), `app/(dashboard)/admin/products/new/page.tsx` | ACTIVE |
| 25 | Catalog | PUT | `/items/{productId}` | Seller / Admin | `lib/itemsApi.ts` (`updateItem`), `components/DashboardProductTable.tsx`, `admin/products/[id]/page.tsx` | ACTIVE |
| 26 | Catalog | DELETE | `/items/{productId}` | Seller / Admin | `app/(dashboard)/admin/products/[id]/page.tsx` | ACTIVE |
| 27 | Catalog | GET | `/products/by-category` | Public | `lib/itemsApi.ts` (`getProductsByCategory`), `components/DynamicStorefront.tsx`, `components/Products.tsx` | ACTIVE |
| 28 | Catalog | GET | `/slugs/{slug}` | Public | `app/product/[productSlug]/page.tsx` | ACTIVE |
| 29 | Media | GET | `/images/{productId}` | Public | `app/product/[productSlug]/page.tsx`, `app/[storeSlug]/product/[productSlug]/page.tsx` | ACTIVE |
| 30 | Media | POST | `/main-image` | Seller / Admin | `admin/products/new/page.tsx`, `admin/products/[id]/page.tsx` | ACTIVE |
| 31 | Categories | GET | `/categories` | Public | `app/api/categories/route.ts`, `admin/categories/page.tsx`, `components/DynamicStorefront.tsx` | ACTIVE |
| 32 | Categories | POST | `/categories` | Admin | `app/api/categories/route.ts`, `admin/categories/new/page.tsx` | ACTIVE |
| 33 | Categories | GET | `/categories/{id}` | Admin | `app/api/categories/[id]/route.ts`, `admin/categories/[id]/page.tsx` | ACTIVE |
| 34 | Categories | PUT | `/categories/{id}` | Admin | `app/api/categories/[id]/route.ts`, `admin/categories/[id]/page.tsx` | ACTIVE |
| 35 | Categories | DELETE | `/categories/{id}` | Admin | `app/api/categories/[id]/route.ts`, `admin/categories/[id]/page.tsx` | ACTIVE |
| 36 | Collections | GET | `/collections` | Public / Admin | `lib/collectionApi.ts` (`getCollections`), `admin/collections/page.tsx` | ACTIVE |
| 37 | Collections | POST | `/collections` | Admin | `lib/collectionApi.ts` (`createCollection`), `admin/collections/new/page.tsx` | ACTIVE |
| 38 | Collections | POST | `/collections/sync` | Admin | `lib/collectionApi.ts` (`syncCollections`), `lib/zohoApi.ts` (`syncZohoCollections`) | ACTIVE |
| 39 | Cart | GET | `/cart` | Customer | `lib/cartApi.ts` (`fetchCart`, `getCart`), `app/checkout/page.tsx` | ACTIVE |
| 40 | Cart | POST | `/cart` | Customer | `lib/cartApi.ts` (`updateCart`), `components/AddToCartSingleProductBtn.tsx` | ACTIVE |
| 41 | Cart | DELETE | `/cart` | Customer | `lib/cartApi.ts` (`clearCart`), `app/checkout/page.tsx` | ACTIVE |
| 42 | Shipping | GET | `/getShippingAddress` | Customer | `lib/shippingApi.ts` (`getShippingAddresses`), `app/checkout/page.tsx` | ACTIVE |
| 43 | Shipping | POST | `/CreateShippingAddress` | Customer | `lib/shippingApi.ts` (`createShippingAddress`), `app/checkout/page.tsx` | ACTIVE |
| 44 | Orders | POST | `/placeorder` | Customer | `app/checkout/page.tsx` (`handleSubmitOrder`) | ACTIVE |
| 45 | Orders | GET | `/orders` | Admin / Seller | `app/api/orders/route.ts`, `components/AdminOrders.tsx`, `admin/page.tsx` | ACTIVE |
| 46 | Orders | POST | `/orders` | Admin / Customer | `app/api/orders/route.ts` | REFERENCED |
| 47 | Orders | GET | `/orders/{id}` | Admin / Seller | `app/api/orders/[id]/route.ts`, `admin/orders/[id]/page.tsx` | ACTIVE |
| 48 | Orders | PUT | `/orders/{id}` | Admin | `app/api/orders/[id]/route.ts`, `admin/orders/[id]/page.tsx` | ACTIVE |
| 49 | Orders | DELETE | `/orders/{id}` | Admin | `app/api/orders/[id]/route.ts`, `admin/orders/[id]/page.tsx` | ACTIVE |
| 50 | Orders | POST | `/orders/sync` | Admin | `lib/zohoApi.ts` (`syncZohoOrders`), `components/AdminOrders.tsx` | ACTIVE |
| 51 | Orders | GET | `/order-product/{id}` | Admin | `admin/orders/[id]/page.tsx` | ACTIVE |
| 52 | Orders | POST | `/api/order-product` | Admin / Internal | `app/api/order-product/route.ts` | REFERENCED |
| 53 | Users | GET | `/users/email/{emailOrLoginId}` | Customer / Admin | `app/checkout/page.tsx`, `components/WishItem.tsx`, `components/Header.tsx`, `hooks/useNotifications.ts` | ACTIVE |
| 54 | Users | GET | `/users` | Admin | `app/api/users/route.ts`, `admin/page.tsx`, `admin/users/page.tsx` | ACTIVE |
| 55 | Users | POST | `/users` | Admin | `app/api/users/route.ts`, `admin/users/new/page.tsx` | ACTIVE |
| 56 | Users | GET | `/users/{id}` | Admin | `app/api/users/[id]/page.tsx` | ACTIVE |
| 57 | Users | PUT | `/users/{id}` | Admin | `app/api/users/[id]/page.tsx` | ACTIVE |
| 58 | Users | DELETE | `/users/{id}` | Admin | `app/api/users/[id]/page.tsx` | ACTIVE |
| 59 | Wishlist | GET | `/api/wishlist/{userId}` | Customer | `components/Header.tsx`, `components/modules/wishlist/index.tsx`, `app/api/wishlist/[id]/route.ts` | ACTIVE |
| 60 | Wishlist | POST | `/api/wishlist` | Customer | `app/api/wishlist/route.ts` | REFERENCED |
| 61 | Wishlist | DELETE | `/api/wishlist/{userId}/{productId}` | Customer | `components/WishItem.tsx`, `app/api/wishlist/[id]/[productId]/route.ts` | ACTIVE |
| 62 | Wishlist | DELETE | `/api/wishlist/{id}` | Customer | `app/actions/index.ts`, `app/api/wishlist/[id]/route.ts` | ACTIVE |
| 63 | Zoho | GET | `/zoho/status` | Admin | `app/api/zoho/status/route.ts`, `admin/page.tsx`, `admin/zoho/page.tsx` | ACTIVE |
| 64 | Zoho | GET | `/zoho/organizations` | Admin | `app/api/zoho/organizations/route.ts`, `admin/page.tsx`, `admin/zoho/page.tsx` | ACTIVE |
| 65 | Zoho | POST | `/zoho/sync` | Admin | `app/api/zoho/sync/route.ts`, `server/routes/zoho.js` | ACTIVE |
| 66 | Zoho | POST | `/zoho/categories/sync` | Admin | `lib/zohoApi.ts` (`syncZohoCategories`), `server/routes/zoho.js` | ACTIVE |
| 67 | Zoho | POST | `/zoho/products/sync` | Admin | `lib/zohoApi.ts` (`syncZohoProducts`), `components/DashboardProductTable.tsx` | ACTIVE |
| 68 | Zoho | POST | `/zoho/items/sync` | Admin | `server/routes/zoho.js` | REFERENCED |
| 69 | Zoho | GET | `/zoho/connect` | Admin | `server/routes/zoho.js` | REFERENCED |
| 70 | Zoho | POST | `/zoho/disconnect` | Admin | `server/routes/zoho.js` | REFERENCED |
| 71 | Zoho | POST | `/zoho/import` | Admin | `server/routes/zoho.js` | REFERENCED |
| 72 | Bulk Upload | POST | `/bulk-upload` | Seller / Admin | `admin/bulk-upload/page.tsx`, `server/routes/bulkUpload.js` | ACTIVE |
| 73 | Bulk Upload | GET | `/bulk-upload` | Seller / Admin | `components/BulkUploadHistory.tsx`, `server/routes/bulkUpload.js` | ACTIVE |
| 74 | Bulk Upload | DELETE | `/bulk-upload/{batchId}` | Seller / Admin | `components/BulkUploadHistory.tsx`, `server/routes/bulkUpload.js` | ACTIVE |
| 75 | Merchants | GET | `/merchants` | Admin | `admin/merchant/page.tsx`, `admin/products/new/page.tsx`, `server/routes/merchant.js` | ACTIVE |
| 76 | Merchants | GET | `/merchants/{id}` | Admin | `admin/merchant/[id]/page.tsx`, `server/routes/merchant.js` | ACTIVE |
| 77 | Merchants | POST | `/merchants` | Admin | `admin/merchant/new/page.tsx`, `server/routes/merchant.js` | ACTIVE |
| 78 | Merchants | PUT | `/merchants/{id}` | Admin | `admin/merchant/[id]/page.tsx`, `server/routes/merchant.js` | ACTIVE |
| 79 | Merchants | DELETE | `/merchants/{id}` | Admin | `admin/merchant/[id]/page.tsx`, `server/routes/merchant.js` | ACTIVE |
| 80 | Notifications | GET | `/api/notifications/{userId}` | Customer | `lib/notification-api.ts` (`getUserNotifications`), `hooks/useNotifications.ts` | ACTIVE |
| 81 | Notifications | GET | `/api/notifications/{userId}/unread-count` | Customer | `lib/notification-api.ts` (`getUnreadCount`), `components/NotificationBell.tsx` | ACTIVE |
| 82 | Notifications | POST | `/api/notifications` | Customer | `lib/notification-api.ts` (`createNotification`) | REFERENCED |
| 83 | Notifications | PUT | `/api/notifications/{id}` | Customer | `lib/notification-api.ts` (`updateNotification`), `components/NotificationCard.tsx` | ACTIVE |
| 84 | Notifications | POST | `/api/notifications/mark-read` | Customer | `lib/notification-api.ts` (`bulkMarkAsRead`) | REFERENCED |
| 85 | Notifications | DELETE | `/api/notifications/{id}` | Customer | `lib/notification-api.ts` (`deleteNotification`) | REFERENCED |
| 86 | Notifications | DELETE | `/api/notifications/bulk` | Customer | `lib/notification-api.ts` (`bulkDeleteNotifications`) | REFERENCED |
| 87 | Search | GET | `/api/search` | Public | `app/api/search/route.ts` | REFERENCED |
| 88 | Reverse Proxy | ALL | `/rest/[...path]` | Pass-through / Auto-Auth | `app/rest/[...path]/route.ts` | ACTIVE |

---

## 1. Configuration / Base URLs

### Primary Backend Base URL
- **Environment Variable:** `REST_API_URL`
- **Configured Value:** `https://192.168.1.42:8443/rest`
- **Client Configuration:** `NEXT_PUBLIC_REST_API_URL` (`https://192.168.1.42:8443/rest`)
- **Central Helper:** `lib/config.ts` exports `REST_API_URL`
- **Server-side Helper:** `lib/server-config.ts` exports `getRestApiUrl()`
- **Proxy/Reverse Proxy:** Next.js Route Handler `app/rest/[...path]/route.ts` transparently proxies `/rest/*` requests to `https://192.168.1.42:8443/rest/*` with SSL bypass (`rejectUnauthorized: false`) and automatic keepalive connection pooling.
- **NextAuth Base URL:** `NEXTAUTH_URL=http://localhost:3000` (Defined in `.env`)
- **Database Base URL:** `DATABASE_URL="mysql://root:password@localhost:3306/electronics_ecommerce"` (Defined in `.env` and `server/.env`)
- **Local Express Backend:** `PORT=3001` (Defined in `server/.env`, `server/app.js`)

---

## 2. Public Storefront APIs

### API: Storefront Complete Package
#### Endpoint
`GET /storefront/{storeSlug}`

#### Base URL
`REST_API_URL` (`https://192.168.1.42:8443/rest`)

#### Full URL
`${REST_API_URL}/storefront/${storeSlug}`

#### Authentication
Public

#### Path Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `storeSlug` | string | Yes | Seller's dynamic store identifier (e.g. `gajendrafashion`) |

#### Request Headers
| Header | Value | Required |
|---|---|---|
| `Accept` | `application/json` | Yes |

#### Request Body
```text
Request Body: Not explicitly defined in frontend (GET request)
```

#### Response Structure (Exact API shape extracted from code)
```json
{
  "statusDescription": "OK",
  "data": {
    "store": {
      "id": "10081",
      "sellerId": "10081",
      "partyId": "10081",
      "storeName": "Gajendra Fashion Store",
      "slug": "gajendrafashion",
      "status": "ACTIVE"
    },
    "theme": {
      "storeSlug": "gajendrafashion"
    },
    "layout": {
      "sections": [],
      "storeSlug": "gajendrafashion",
      "published": true
    },
    "navigation": [
      {
        "label": "Home",
        "href": "/gajendrafashion",
        "type": "home"
      }
    ],
    "categories": [
      {
        "id": "contractor-garbage-bags",
        "categoryId": "contractor-garbage-bags",
        "name": "Contractor Garbage Bags",
        "slug": "contractor-garbage-bags"
      }
    ],
    "collections": [
      {
        "id": "public-gutster",
        "collectionId": "public-gutster",
        "name": "Public Gutster",
        "slug": "public-gutster"
      }
    ],
    "featuredProducts": [],
    "latestProducts": [],
    "products": []
  }
}
```

#### Error Response
```json
{
  "statusCode": 404,
  "statusDescription": "Not Found",
  "errorMessage": "Store not found"
}
```

#### Used By
- `lib/storefrontApi.ts` -> `getStorefront(storeSlug)`
- `app/[storeSlug]/page.tsx` -> `SellerStorefrontPage` and `generateMetadata`
- `app/[storeSlug]/product/[productSlug]/page.tsx` -> `ProductPage`
- `app/[storeSlug]/category/[categorySlug]/page.tsx` -> `StoreCategoryPage`
- `app/[storeSlug]/collections/[collectionSlug]/page.tsx` -> `StoreCollectionPage`
- `context/StoreContext.tsx` -> `StoreProvider`

#### Purpose
Fetches full multi-seller storefront package including identity, theme, layout, navigation menus, categories, collections, and featured/latest products.

---

### API: Storefront Products Listing
#### Endpoint
`GET /storefront/{storeSlug}/products`

#### Base URL
`REST_API_URL`

#### Full URL
`${REST_API_URL}/storefront/${storeSlug}/products`

#### Authentication
Public

#### Path Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `storeSlug` | string | Yes | Target store slug |

#### Response
```json
{
  "data": {
    "products": [],
    "productCount": 0
  }
}
```

#### Used By
- `lib/storefrontApi.ts` -> `getStoreProducts(storeSlug)`

---

### API: Storefront Single Product Detail
#### Endpoint
`GET /storefront/{storeSlug}/products/{productSlug}`

#### Base URL
`REST_API_URL`

#### Full URL
`${REST_API_URL}/storefront/${storeSlug}/products/${productSlug}`

#### Authentication
Public

#### Path Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `storeSlug` | string | Yes | Target store slug |
| `productSlug` | string | Yes | Product slug or ID |

#### Response
```json
{
  "data": {
    "product": {
      "id": "string",
      "productId": "string",
      "sku": "string",
      "name": "string",
      "title": "string",
      "slug": "string",
      "description": "string",
      "price": 0,
      "source": "zoho",
      "syncedAt": "string",
      "inStock": 1
    }
  }
}
```

#### Used By
- `lib/storefrontApi.ts` -> `getStoreProduct(storeSlug, productSlug)`
- `app/[storeSlug]/product/[productSlug]/page.tsx`

---

### API: Storefront Categories & Category Detail
#### Endpoints
- `GET /storefront/{storeSlug}/categories`
- `GET /storefront/{storeSlug}/categories/{categorySlug}`

#### Path Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `storeSlug` | string | Yes | Target store slug |
| `categorySlug` | string | Conditional | Target category identifier |

#### Response (`GET /storefront/{storeSlug}/categories/{categorySlug}`)
```json
{
  "data": {
    "category": {
      "id": "string",
      "categoryId": "string",
      "name": "string",
      "slug": "string"
    },
    "products": []
  }
}
```

#### Used By
- `lib/storefrontApi.ts` -> `getStoreCategories(storeSlug)`, `getStoreCategory(storeSlug, categorySlug)`
- `app/[storeSlug]/category/[categorySlug]/page.tsx`

---

### API: Storefront Collections & Collection Detail
#### Endpoints
- `GET /storefront/{storeSlug}/collections`
- `GET /storefront/{storeSlug}/collections/{collectionSlug}`

#### Used By
- `lib/storefrontApi.ts` -> `getStoreCollections(storeSlug)`, `getStoreCollection(storeSlug, collectionSlug)`
- `app/[storeSlug]/collections/[collectionSlug]/page.tsx`

---

### API: Storefront Published Theme & Layout
#### Endpoints
- `GET /storefront/{storeSlug}/theme`
- `GET /storefront/{storeSlug}/layout`

#### Used By
- `lib/storefrontApi.ts` -> `getStoreTheme(storeSlug)`, `getStoreLayout(storeSlug)`

---

## 3. Seller APIs

### API: Get All Sellers
#### Endpoint
`GET /sellers`

#### Base URL
`REST_API_URL`

#### Authentication
Public / Seller

#### Response
```json
{
  "data": {
    "sellers": [
      {
        "slug": "gajendrafashion",
        "name": "Gajendra Fashion Store",
        "email": "test102@gmail.com",
        "storeName": "Gajendra Fashion Store",
        "status": "ACTIVE",
        "userLoginId": "test102@gmail.com",
        "partyId": "10081",
        "productCount": 201
      }
    ]
  }
}
```

#### Used By
- `lib/storefrontApi.ts` -> `getAllSellers()`
- `app/(dashboard)/admin/login/page.tsx` -> Seller lookup by userLoginId/email
- `app/(dashboard)/admin/profile/page.tsx` -> Slug resolution

---

### API: Get Seller Details by Slug
#### Endpoint
`GET /sellers/{storeSlug}`

#### Base URL
`REST_API_URL`

#### Full URL
`${REST_API_URL}/sellers/${storeSlug}`

#### Authentication
Public / Seller

#### Path Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `storeSlug` | string | Yes | Seller identifier or slug from URL (e.g., `gajendrafashion`) |

#### Response Structure (Exact API shape from backend response)
```json
{
  "statusDescription": "OK",
  "data": {
    "email": "test102@gmail.com",
    "name": "test102@gmail.com User",
    "productCount": 201,
    "products": [
      {
        "id": "3604740000016745036",
        "productId": "3604740000016745036",
        "sku": "3604740000016745036",
        "name": "(C) REFUNDABLE INJECTOR COR",
        "title": "(C) REFUNDABLE INJECTOR COR",
        "slug": "c-refundable-injector-cor",
        "description": "<div></div>",
        "price": 200,
        "source": "zoho",
        "syncedAt": "2026-10-12 19:40:52.711"
      }
    ],
    "seller": {
      "slug": "gajendrafashion",
      "name": "test102@gmail.com User",
      "email": "test102@gmail.com",
      "storeName": "Gajendra Fashion Store",
      "status": "ACTIVE",
      "userLoginId": "test102@gmail.com",
      "partyId": "10081"
    },
    "slug": "gajendrafashion",
    "storeName": "Gajendra Fashion Store"
  }
}
```

#### Used By
- `lib/storefrontApi.ts` -> `getSellerDetails(storeSlug)`, `getSellerProducts(storeSlug)`
- `app/[storeSlug]/page.tsx`
- `app/[storeSlug]/product/[productSlug]/page.tsx`
- `app/[storeSlug]/category/[categorySlug]/page.tsx`
- `app/[storeSlug]/collections/[collectionSlug]/page.tsx`
- `app/(dashboard)/admin/profile/page.tsx` -> `fetchSellerDetails()`
- `context/StoreContext.tsx`

---

### API: Update Seller Profile
#### Endpoint
`POST /sellers/profile`

#### Base URL
`REST_API_URL`

#### Authentication
Seller (`Authorization: Bearer <seller_access_token>`)

#### Request Headers
| Header | Value | Required |
|---|---|---|
| `Content-Type` | `application/json` | Yes |
| `Accept` | `application/json` | Yes |
| `Authorization` | `Bearer <seller_token>` | Yes |

#### Request Body
```json
{
  "storeName": "Gajendra Fashion Store",
  "slug": "gajendrafashion"
}
```

#### Response
```json
{
  "statusCode": 200,
  "statusDescription": "OK",
  "successMessage": "Store settings updated successfully! 🎉",
  "data": {
    "slug": "gajendrafashion",
    "storeName": "Gajendra Fashion Store"
  }
}
```

#### Error Response
- `401`: Session expired (`handleSellerUnauthorized()`)
- `409`: Slug conflict (`"This store slug is already in use. Please choose another slug."`)

#### Used By
- `app/(dashboard)/admin/profile/page.tsx` -> `handleSaveChanges`

---

## 4. Seller Authentication APIs

### API: Seller Login
#### Endpoint
`POST /auth/seller/login` (fallback to `POST /auth/login` on 404)

#### Base URL
`REST_API_URL`

#### Authentication
Public

#### Request Body
```json
{
  "username": "test102@gmail.com",
  "userLoginId": "test102@gmail.com",
  "email": "test102@gmail.com",
  "password": "Password123"
}
```

#### Response
```json
{
  "statusCode": 200,
  "statusDescription": "OK",
  "data": {
    "access_token": "eyJhbGciOi...",
    "userLoginId": "test102@gmail.com",
    "role": "SELLER",
    "storeName": "Gajendra Fashion Store",
    "slug": "gajendrafashion",
    "token_type": "Bearer",
    "expires_in": "1800",
    "partyId": "10081"
  }
}
```

#### Token Storage & Session
- `localStorage.setItem("seller_access_token", token)`
- `localStorage.setItem("seller_slug", slug)`
- `localStorage.setItem("seller_storeName", storeName)`
- `localStorage.setItem("seller_userLoginId", userLoginId)`
- `localStorage.setItem("seller_partyId", partyId)`
- `localStorage.setItem("seller_user", JSON.stringify(userInfo))`

#### Used By
- `app/(dashboard)/admin/login/page.tsx` -> `handleSubmit`
- `server/routes/auth.js` -> `router.post("/seller/login")`

---

### API: Seller Signup / Registration
#### Endpoint
`POST /auth/seller/signup` (fallback to `POST /auth/signup` on 404)

#### Base URL
`REST_API_URL`

#### Authentication
Public

#### Request Body
```json
{
  "email": "merchant@example.com",
  "password": "SecurePassword123!",
  "username": "merchantuser",
  "userLoginId": "merchantuser",
  "firstName": "John",
  "lastName": "Doe",
  "name": "John Doe",
  "storeName": "John Doe Electronics"
}
```

#### Response
```json
{
  "statusCode": 200,
  "statusDescription": "OK",
  "data": {
    "access_token": "eyJhbGciOi...",
    "userLoginId": "merchantuser",
    "role": "SELLER",
    "storeName": "John Doe Electronics",
    "slug": "john-doe-electronics",
    "token_type": "Bearer",
    "expires_in": "1800"
  }
}
```

#### Used By
- `app/(dashboard)/admin/register/page.tsx` -> `handleSubmit`
- `server/routes/auth.js` -> `router.post("/seller/signup")`

---

### API: System Basic Auth Token Generation
#### Endpoint
`POST /auth/token`

#### Base URL
`REST_API_URL`

#### Authentication
Basic Auth (`Authorization: Basic base64(OFBIZ_USER:OFBIZ_PASSWORD)`)

#### Purpose
Used by the Next.js server proxy (`app/rest/[...path]/route.ts`) and API route handlers (`app/api/cart/route.ts`, `app/api/categories/route.ts`, `server/routes/zoho.js`) to cache system-level access tokens for server-to-server operations.

---

## 5. Customer Authentication APIs

### API: Customer Login
#### Endpoint
`POST /auth/login`

#### Base URL
`REST_API_URL`

#### Authentication
Public

#### Request Body
```json
{
  "username": "customer@example.com",
  "userLoginId": "customer@example.com",
  "email": "customer@example.com",
  "password": "Password123",
  "firstName": "",
  "lastName": ""
}
```

#### Response
```json
{
  "statusCode": 200,
  "statusDescription": "OK",
  "successMessage": "Login successful.",
  "data": {
    "access_token": "eyJhbGciOi...",
    "userLoginId": "customer@example.com",
    "token_type": "Bearer",
    "expires_in": "1800"
  }
}
```

#### Token Storage & Session
- `localStorage.setItem("access_token", token)`
- `localStorage.setItem("userLoginId", userLoginId)`
- `localStorage.setItem("customer_email", email)`
- `localStorage.setItem("customer_role", "CUSTOMER")`
- `localStorage.setItem("customer_user", JSON.stringify(userInfo))`

#### Used By
- `app/login/page.tsx` -> `handleSubmit`
- `lib/auth.ts` -> `NextAuth CredentialsProvider authorize()`
- `server/routes/auth.js` -> `router.post("/login")`

---

### API: Customer Signup
#### Endpoint
`POST /auth/signup`

#### Base URL
`REST_API_URL`

#### Authentication
Public

#### Request Body
```json
{
  "email": "customer@example.com",
  "password": "Password123!",
  "username": "customer",
  "userLoginId": "customer",
  "firstName": "Jane",
  "lastName": "Doe"
}
```

#### Response
```json
{
  "statusCode": 200,
  "statusDescription": "OK",
  "successMessage": "Account created! Please sign in. 🎉"
}
```

#### Used By
- `app/register/page.tsx` -> `handleSubmit`
- `server/routes/auth.js` -> `router.post("/signup")`

---

### API: Customer Logout
#### Endpoint
`POST /auth/logout`

#### Base URL
`REST_API_URL`

#### Authentication
Customer (`Authorization: Bearer <access_token>`)

#### Request Body
```json
{
  "userLoginId": "customer@example.com",
  "access_token": "eyJhbGciOi..."
}
```

#### Used By
- `lib/api.ts` -> `authLogout()`
- `server/routes/auth.js` -> `router.post("/logout")`

---

### API: Customer Local Registration (Prisma)
#### Endpoint
`POST /api/register`

#### Base URL
Next.js internal route handler

#### Request Body
```json
{
  "email": "string",
  "password": "string",
  "username": "string",
  "userLoginId": "string",
  "firstName": "string",
  "lastName": "string"
}
```

#### Used By
- `app/api/register/route.ts`

---

### API: Customer Password Reset Flow
#### Endpoints
- `POST /password/forgot`
- `POST /password/reset`

#### Request Bodies
- `/password/forgot`:
  ```json
  {
    "userLoginId": "customer@example.com",
    "email": "customer@example.com"
  }
  ```
- `/password/reset`:
  ```json
  {
    "token": "reset-token-string",
    "newPassword": "NewPassword123!",
    "newPasswordVerify": "NewPassword123!"
  }
  ```

#### Used By
- `app/api/password/forgot/route.ts`
- `app/api/password/reset/route.ts`
- `app/forgot-password/page.tsx`

---

## 6. Product APIs

### API: Get Items Catalog
#### Endpoint
`GET /items`

#### Base URL
`REST_API_URL` (and Next.js proxy `app/api/items/route.ts`)

#### Query Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `viewSize` | string/number | No | Pagination size (e.g. `20`, `50`) |
| `viewIndex` | string/number | No | Page index offset (0-indexed) |
| `keyword` | string | No | Search keyword |
| `organizationId` | string | No | Zoho Commerce Organization ID |

#### Response
```json
{
  "data": {
    "items": [
      {
        "productId": "string",
        "internalName": "string",
        "name": "string",
        "description": "string",
        "price": 100,
        "currencyUomId": "USD",
        "sku": "string",
        "productTypeId": "FINISHED_GOOD",
        "stock_on_hand": 10,
        "rate": 100
      }
    ]
  }
}
```

#### Used By
- `lib/itemsApi.ts` -> `itemsApi.getItems()`
- `components/DashboardProductTable.tsx` -> `loadData()`
- `components/Products.tsx` -> Shop listing
- `components/DynamicStorefront.tsx` -> Storefront hero/grid
- `app/(dashboard)/admin/page.tsx` -> Dashboard metric calculation
- `app/(dashboard)/admin/theme/page.tsx` -> Theme preview
- `app/api/search/route.ts`

---

### API: Get Item Details by Product ID
#### Endpoint
`GET /items/{productId}`

#### Query Parameters
`?productId={productId}&productI={productId}`

#### Used By
- `lib/itemsApi.ts` -> `itemsApi.getItemById(productId)`
- `components/DashboardProductTable.tsx` -> `handleInspect`
- `app/product/[productSlug]/page.tsx`
- `app/(dashboard)/admin/products/[id]/page.tsx`

---

### API: Create Item
#### Endpoint
`POST /items`

#### Base URL
`REST_API_URL`

#### Request Body
```json
{
  "internalName": "Product Title",
  "currencyUomId": "USD",
  "productId": "PROD-101",
  "price": 199.99,
  "name": "Product Title",
  "description": "Detailed description",
  "sku": "PROD-101",
  "productTypeId": "FINISHED_GOOD"
}
```

#### Used By
- `lib/itemsApi.ts` -> `itemsApi.createItem()`
- `app/(dashboard)/admin/products/new/page.tsx`

---

### API: Update Item
#### Endpoint
`PUT /items/{productId}`

#### Request Body
```json
{
  "internalName": "Product Title",
  "currencyUomId": "USD",
  "productId": "PROD-101",
  "price": 199.99,
  "name": "Product Title",
  "description": "Detailed description",
  "productTypeId": "FINISHED_GOOD"
}
```

#### Used By
- `lib/itemsApi.ts` -> `itemsApi.updateItem()`
- `components/DashboardProductTable.tsx` -> `handleUpdateSubmit`
- `app/(dashboard)/admin/products/[id]/page.tsx` -> `handleUpdateProduct`

---

### API: Delete Item
#### Endpoint
`DELETE /items/{productId}`

#### Used By
- `app/(dashboard)/admin/products/[id]/page.tsx` -> `handleDeleteProduct`

---

### API: Get Products by Category
#### Endpoint
`GET /products/by-category`

#### Query Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `input` | string (JSON) | Yes | `encodeURIComponent(JSON.stringify({ id, categoryId }))` |

#### Used By
- `lib/itemsApi.ts` -> `itemsApi.getProductsByCategory()`
- `components/DynamicStorefront.tsx`
- `components/CategoryMenu.tsx`
- `components/Products.tsx`
- `app/preview/page.tsx`

---

### API: Get Product by Slug
#### Endpoint
`GET /slugs/{slug}`

#### Used By
- `app/product/[productSlug]/page.tsx`

---

## 7. Category APIs

### API: Get Categories
#### Endpoint
`GET /categories`

#### Base URL
`REST_API_URL` (also routed through `app/api/categories/route.ts` via Next.js rewrite)

#### Response
```json
{
  "data": {
    "categories": [
      {
        "id": "string",
        "categoryId": "string",
        "name": "string",
        "slug": "string"
      }
    ]
  }
}
```

#### Used By
- `app/(dashboard)/admin/categories/page.tsx`
- `app/(dashboard)/admin/page.tsx`
- `app/(dashboard)/admin/products/new/page.tsx`
- `app/(dashboard)/admin/products/[id]/page.tsx`
- `components/DynamicStorefront.tsx`
- `app/preview/page.tsx`

---

### API: Create Category
#### Endpoint
`POST /categories`

#### Request Body
```json
{
  "name": "Category Name",
  "slug": "category-name",
  "description": "Category Description",
  "image": "image.jpg",
  "parentId": "optional-parent-id"
}
```

#### Used By
- `app/(dashboard)/admin/categories/new/page.tsx`
- `app/api/categories/route.ts`

---

### API: Category Detail, Update, and Delete
#### Endpoints
- `GET /categories/{id}`
- `PUT /categories/{id}`
- `DELETE /categories/{id}`

#### Used By
- `app/(dashboard)/admin/categories/[id]/page.tsx`
- `app/api/categories/[id]/route.ts`

---

### API: Sync Zoho Categories
#### Endpoint
`POST /zoho/categories/sync`

#### Request Body
```json
{
  "organizationId": "string"
}
```

#### Used By
- `lib/zohoApi.ts` -> `syncZohoCategories()`
- `app/api/zoho/categories/sync/route.ts`
- `server/routes/zoho.js`

---

## 8. Collection APIs

### API: Get Collections
#### Endpoint
`GET /collections`

#### Base URL
`REST_API_URL` (and `app/api/collections/route.ts`)

#### Response
```json
{
  "data": {
    "collections": [
      {
        "id": "string",
        "collectionId": "string",
        "name": "string",
        "collectionName": "string",
        "handle": "string",
        "description": "string",
        "itemCount": 10,
        "status": "ACTIVE"
      }
    ]
  }
}
```

#### Used By
- `lib/collectionApi.ts` -> `getCollections()`
- `app/(dashboard)/admin/collections/page.tsx`
- `app/(dashboard)/admin/collections/[id]/page.tsx`

---

### API: Create Collection
#### Endpoint
`POST /collections`

#### Request Body
```json
{
  "name": "Collection Name",
  "collectionName": "Collection Name",
  "handle": "collection-handle",
  "description": "Collection Description"
}
```

#### Used By
- `lib/collectionApi.ts` -> `createCollection()`
- `app/(dashboard)/admin/collections/new/page.tsx`
- `app/(dashboard)/admin/collections/[id]/page.tsx`

---

### API: Sync Collections with Zoho Commerce
#### Endpoint
`POST /collections/sync` (or `/zoho/collections/sync`)

#### Request Body
```json
{
  "organizationId": "string"
}
```

#### Used By
- `lib/collectionApi.ts` -> `syncCollections()`
- `lib/zohoApi.ts` -> `syncZohoCollections()`
- `app/(dashboard)/admin/collections/page.tsx`
- `app/api/collections/sync/route.ts`

---

## 9. Cart APIs

### API: Get Cart
#### Endpoint
`GET /cart`

#### Base URL
`REST_API_URL` (intercepted by `middleware.ts` to `app/api/cart/route.ts` when request accepts JSON)

#### Authentication
Customer (`Authorization: Bearer <customer_token>`)

#### Request Headers
| Header | Value | Required |
|---|---|---|
| `Accept` | `application/json` | Yes |
| `Authorization` | `Bearer <access_token>` | Yes |

#### Response
```json
{
  "data": {
    "cart": {
      "orderId": "string",
      "status": "ORDER_CREATED",
      "currency": "USD",
      "total": 299.98,
      "items": [
        {
          "orderItemSeqId": "00001",
          "productId": "PROD-01",
          "name": "Product Name",
          "quantity": 2,
          "price": 149.99,
          "image": "/images/prod.jpg"
        }
      ]
    }
  }
}
```

#### 401 Behavior
Returns `{ ok: false, status: 401, error: "Unauthorized: Session expired or invalid token" }`. In browser context, triggers `handleCustomerUnauthorized()`.

#### Used By
- `lib/cartApi.ts` -> `cartApi.fetchCart()`, `cartApi.getCart()`
- `app/checkout/page.tsx`
- `app/login/page.tsx`
- `app/cart/page.tsx`

---

### API: Update / Add to Cart
#### Endpoint
`POST /cart`

#### Base URL
`REST_API_URL` (and `app/api/cart/route.ts`)

#### Authentication
Customer (`Authorization: Bearer <customer_token>`)

#### Request Body (Exact schema)
```json
{
  "quantity": "1",
  "productId": "PROD-01",
  "price": "149.99",
  "name": "Product Name"
}
```

#### Response
```json
{
  "ok": true,
  "status": 200,
  "cart": {
    "items": []
  }
}
```

#### Used By
- `lib/cartApi.ts` -> `cartApi.updateCart()`, `cartApi.addToCart()`
- `components/AddToCartSingleProductBtn.tsx`
- `components/BuyNowSingleProductBtn.tsx`
- `components/QuantityInputCart.tsx`

---

### API: Clear Cart
#### Endpoint
`DELETE /cart`

#### Base URL
`REST_API_URL` (and `app/api/cart/route.ts`)

#### Authentication
Customer (`Authorization: Bearer <customer_token>`)

#### Used By
- `lib/cartApi.ts` -> `cartApi.clearCart()`
- `app/checkout/page.tsx` -> Clears cart after placing order

---

## 10. Wishlist APIs

> [!NOTE]
> The backend OFBiz REST service does not expose a native `/wishlist` endpoint. The frontend uses Next.js Route Handlers backed by the local Prisma MySQL database.

### API: Get User Wishlist
#### Endpoint
`GET /api/wishlist/{userId}`

#### Full URL
`${window.location.origin}/api/wishlist/${userId}`

#### Authentication
Customer (identified by `userId`)

#### Response
```json
[
  {
    "id": "wishlist-id",
    "userId": "user-id",
    "productId": "prod-id",
    "product": {
      "id": "prod-id",
      "title": "Product Title",
      "price": 100,
      "mainImage": "/placeholder.jpg",
      "slug": "prod-slug",
      "inStock": 1
    }
  }
]
```

#### Used By
- `components/Header.tsx` -> Wishlist badge count
- `components/modules/wishlist/index.tsx` -> Wishlist table
- `app/api/wishlist/[id]/route.ts`

---

### API: Add Item to Wishlist
#### Endpoint
`POST /api/wishlist`

#### Request Body
```json
{
  "userId": "string",
  "productId": "string"
}
```

#### Used By
- `app/api/wishlist/route.ts`

---

### API: Delete Item from Wishlist
#### Endpoints
- `DELETE /api/wishlist/{userId}/{productId}` (Used by `components/WishItem.tsx`)
- `DELETE /api/wishlist/{id}` (Used by `app/actions/index.ts` -> `deleteWishItem`)

---

## 11. Shipping Address APIs

### API: Get Shipping Addresses
#### Endpoint
`GET /getShippingAddress`

#### Base URL
`REST_API_URL` (rewritten via `next.config.mjs` and `app/api/getShippingAddress/route.ts`)

#### Authentication
Customer (`Authorization: Bearer <customer_token>`)

#### Response Structure (Exact API shape)
```json
{
  "statusDescription": "OK",
  "data": {
    "addresses": [
      {
        "addressId": "10041",
        "toName": "John Doe",
        "name": "John Doe",
        "phone": "1234567890",
        "address1": "123 Main Street",
        "address2": "Suite 400",
        "city": "New York",
        "state": "NY",
        "stateProvinceGeoId": "NY",
        "postalCode": "10001",
        "country": "United States",
        "countryGeoId": "USA",
        "isDefault": true
      }
    ]
  }
}
```

#### Used By
- `lib/shippingApi.ts` -> `shippingApi.getShippingAddresses()`, `shippingApi.getAddresses()`
- `app/checkout/page.tsx` -> `loadAddresses()`

---

### API: Create Shipping Address
#### Endpoint
`POST /CreateShippingAddress`  
(also rewritten from `/CreateShippingAddres` and `/createShippingAddress` in `next.config.mjs`)

#### Base URL
`REST_API_URL` (and `app/api/CreateShippingAddress/route.ts`)

#### Authentication
Customer (`Authorization: Bearer <customer_token>`)

#### Request Body (Exact schema sent by code)
```json
{
  "countryGeoId": "USA",
  "country": "United States",
  "phone": "1234567890",
  "city": "New York",
  "address2": "Suite 400",
  "toName": "John Doe",
  "address1": "123 Main Street",
  "postalCode": "10001",
  "name": "John Doe",
  "stateProvinceGeoId": "NY",
  "state": "NY"
}
```

#### Response
```json
{
  "statusCode": 0,
  "statusDescription": "OK",
  "successMessage": "Shipping address created.",
  "data": {
    "addressId": "10042",
    "address": {
      "addressId": "10042",
      "toName": "John Doe",
      "address1": "123 Main Street"
    }
  }
}
```

#### Used By
- `lib/shippingApi.ts` -> `shippingApi.createShippingAddress()`
- `app/checkout/page.tsx` -> `handleSaveNewAddress()`

---

## 12. Checkout APIs

### Checkout Flow Implementation
1. **Initialize Checkout:**
   - Retrieve cart: `GET /cart` (`cartApi.fetchCart()`)
   - Validate items and positive total.
2. **Resolve Authenticated Customer Details:**
   - Resolve email from session / `localStorage`.
   - Query backend customer info: `GET /users/email/{userIdentifier}`.
3. **Fetch Available Shipping Addresses:**
   - Query: `GET /getShippingAddress` (`shippingApi.getShippingAddresses()`).
   - If user inputs new address: `POST /CreateShippingAddress` (`shippingApi.createShippingAddress()`).
4. **Select Payment Method:**
   - Client-side selection only (`COD`, `Card`, `UPI`).
   - **Payment Gateway API: Not found** (no gateway transaction endpoints exist).
5. **Execute Order Placement:**
   - Call: `POST /placeorder`.
6. **Post-Order Completion:**
   - Empty user's cart: `DELETE /cart` (`cartApi.clearCart()`).
   - Route to success screen: `/checkout/success?orderId={orderId}`.

---

## 13. Payment APIs

```text
Payment API: Not found
```

#### Code Findings
In `app/checkout/page.tsx`, payment methods (`Cash on Delivery`, `Credit / Debit Card`, `UPI`) are handled entirely in frontend state (`selectedPaymentMethod`). No payment processing endpoint, webhook, or gateway SDK (such as Razorpay, Stripe, PayPal, or Cashfree) is called.

---

## 14. Order APIs

### API: Place Order
#### Endpoint
`POST /placeorder`

#### Base URL
`REST_API_URL`

#### Authentication
Customer (`Authorization: Bearer <customer_token>`)

#### Request Body (Exact schema sent by code)
```json
{
  "notes": "Please deliver between 2-5pm",
  "orderNote": "Please deliver between 2-5pm",
  "name": "John Doe",
  "email": "customer@example.com",
  "customerName": "John Doe",
  "addressId": "10041"
}
```
*(Notice: No paymentMethod, sellerId, or storeSlug is injected unless explicitly required by backend schema).*

#### Response Structure
```json
{
  "statusCode": 200,
  "statusDescription": "OK",
  "orderId": "10081",
  "data": {
    "orderId": "10081"
  }
}
```

#### Error Handling
- `401`: Unauthorized session -> Triggers `handle401Unauthorized()`
- `409`: Duplicate order detected -> `"Duplicate order detected. Please wait a moment."`
- `403`: Forbidden -> `"Forbidden: You do not have permission to place this order."`
- `404`: Order service not found -> `"Order service endpoint not found."`
- `422` / `400`: Validation failure -> Iterates over `errorData.details`
- `429`: Rate limit -> `"Too many requests. Please wait a moment and try again."`
- `500`: Server error message displayed

#### Used By
- `app/checkout/page.tsx` -> `handleSubmitOrder()`

---

### API: Order Listing & Filtering
#### Endpoint
`GET /orders`

#### Query Parameters
| Parameter | Type | Required | Description |
|---|---|---|---|
| `input` | string (JSON) | No | `{"viewIndex":0,"viewSize":10,"keyword":"","status":"all"}` |

#### Response
```json
{
  "statusCode": 0,
  "statusDescription": "OK",
  "orders": [],
  "data": {
    "orders": [],
    "total": 0
  },
  "pagination": {
    "total": 0
  }
}
```

#### Used By
- `components/AdminOrders.tsx` -> `loadOrders()`
- `app/(dashboard)/admin/page.tsx`
- `app/api/orders/route.ts`

---

### API: Order Details, Update, Delete
#### Endpoints
- `GET /orders/{id}`
- `PUT /orders/{id}`
- `DELETE /orders/{id}`

#### Used By
- `app/(dashboard)/admin/orders/[id]/page.tsx`
- `app/api/orders/[id]/route.ts`

---

### API: Synchronize Orders with Zoho Commerce
#### Endpoint
`POST /orders/sync` (or `/zoho/orders/sync`)

#### Request Body
```json
{
  "organizationId": "string"
}
```

#### Used By
- `components/AdminOrders.tsx` -> `handleOrderSync()`
- `lib/zohoApi.ts` -> `syncZohoOrders()`
- `app/api/orders/sync/route.ts`

---

### API: Order Products Sub-resource
#### Endpoints
- `GET /order-product/{id}` (Used by `app/(dashboard)/admin/orders/[id]/page.tsx`)
- `POST /api/order-product` (Used by `app/api/order-product/route.ts`)

---

## 15. Customer Profile & User APIs

### API: Lookup User by Email or Login ID
#### Endpoint
`GET /users/email/{emailOrIdentifier}`

#### Full URL
`${REST_API_URL}/users/email/${encodeURIComponent(userIdentifier)}`

#### Authentication
Customer / Seller / Admin (`Authorization: Bearer <token>`)

#### Response
```json
{
  "id": "user_id_string",
  "email": "customer@example.com",
  "userLoginId": "customer",
  "username": "customer",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Used By
- `app/checkout/page.tsx` -> Resolves user email before placing order
- `components/WishItem.tsx` -> Resolves `userId` for wishlist deletions
- `components/Header.tsx` -> Resolves `userId` for wishlist count
- `components/modules/wishlist/index.tsx`
- `hooks/useNotifications.ts`

---

### API: Users Management (Admin)
#### Endpoints
- `GET /users`
- `POST /users` (body: `{ email, password, role, firstName, lastName, username }`)
- `GET /users/{id}`
- `PUT /users/{id}` (body: `{ email, role, password? }`)
- `DELETE /users/{id}`

#### Used By
- `app/(dashboard)/admin/users/page.tsx`
- `app/(dashboard)/admin/users/new/page.tsx`
- `app/(dashboard)/admin/users/[id]/page.tsx`
- `app/api/users/route.ts`

---

## 16. Zoho Integration APIs

### API: Zoho Connection Status
#### Endpoint
`GET /zoho/status`

#### Base URL
`REST_API_URL` (and `app/api/zoho/status/route.ts`)

#### Response
```json
{
  "connected": true,
  "status": "CONNECTED"
}
```

#### Used By
- `app/(dashboard)/admin/page.tsx`
- `app/(dashboard)/admin/zoho/page.tsx`
- `server/routes/zoho.js`

---

### API: Zoho Organizations Listing
#### Endpoint
`GET /zoho/organizations`

#### Base URL
`REST_API_URL` (and `app/api/zoho/organizations/route.ts`)

#### Response
```json
{
  "data": {
    "organizations": [
      {
        "organization_id": "string",
        "name": "Zoho Organization Name"
      }
    ]
  }
}
```

#### Used By
- `app/(dashboard)/admin/page.tsx`
- `app/(dashboard)/admin/zoho/page.tsx`

---

### API: Full Zoho Resource Synchronization
#### Endpoint
`POST /zoho/sync`

#### Request Body
```json
{
  "organizationId": "string"
}
```

#### Used By
- `app/api/zoho/sync/route.ts`
- `server/routes/zoho.js`

---

### API: Zoho Items Synchronization
#### Endpoints
- `POST /zoho/products/sync`
- `POST /zoho/categories/sync`
- `POST /collections/sync`
- `POST /orders/sync`
- `POST /zoho/items/sync`
- `POST /zoho/import`

#### Used By
- `lib/zohoApi.ts`
- `components/DashboardProductTable.tsx`
- `server/routes/zoho.js`

---

## 17. Theme APIs

#### Findings from Code
- Storefront theme data is loaded remotely via `GET /storefront/{storeSlug}/theme` or in the root package `GET /storefront/{storeSlug}`.
- Seller Theme Customizer pages (`app/(dashboard)/admin/theme/*` including layout, header, footer, colors, typography, categories) use a client-side Zustand store (`app/_zustand/themeStore.ts`).
- **No separate Theme CRUD backend endpoints** exist; customizations are held in client state and previewed via `app/preview/page.tsx` and `app/(dashboard)/admin/theme/preview/page.tsx`.

---

## 18. Layout APIs

#### Findings from Code
- Storefront layout data is fetched via `GET /storefront/{storeSlug}/layout` or in the root `GET /storefront/{storeSlug}` package.
- Layout sections (`sections: []`, `published: boolean`) are received inside `data.layout`.
- Layout builder presets are held in client-side state (`layoutPresetsList` in `app/_zustand/themeStore.ts`).

---

## 19. Navigation APIs

#### Findings from Code
- Navigation menus are returned dynamically as part of the `GET /storefront/{storeSlug}` payload under `data.navigation` (`[{ label, href, type }]`).
- Default fallback navigation is constructed dynamically as `[{ label: "Home", href: "/{storeSlug}", type: "home" }]`.

---

## 20. Media & Image Upload APIs

### API: Main Product Image Upload
#### Endpoint
`POST /main-image`

#### Base URL
`REST_API_URL` (or Express server `/api/main-image`)

#### Request Headers
`Content-Type: multipart/form-data`

#### Request Body
- `uploadedFile`: File blob
- `file`: File blob

#### Response
```json
{
  "imageUrl": "/uploads/products/image.jpg",
  "url": "/uploads/products/image.jpg"
}
```

#### Used By
- `app/(dashboard)/admin/products/new/page.tsx` -> `handleImageFileChange()`
- `app/(dashboard)/admin/products/[id]/page.tsx` -> `handleImageFileChange()`
- `server/routes/mainImages.js`

---

### API: Get Product Images by Product ID
#### Endpoint
`GET /images/{productId}`

#### Response
```json
[
  {
    "id": "img-01",
    "image": "/uploads/prod-01.jpg"
  }
]
```

#### Used By
- `app/product/[productSlug]/page.tsx`
- `app/[storeSlug]/product/[productSlug]/page.tsx`
- `server/routes/productImages.js`

---

## 21. Domain APIs

```text
Domain API: Not found
```

#### Findings
No custom domain binding, verification, or DNS management API endpoints exist in the project code. Storefronts are scoped using path slugs (e.g. `/{storeSlug}`).

---

## 22. Admin Management APIs

### API: Merchants CRUD
#### Endpoints
- `GET /merchants`
- `GET /merchants/{id}`
- `POST /merchants` (FormData)
- `PUT /merchants/{id}` (FormData)
- `DELETE /merchants/{id}`

#### Used By
- `app/(dashboard)/admin/merchant/page.tsx`
- `app/(dashboard)/admin/merchant/new/page.tsx`
- `app/(dashboard)/admin/merchant/[id]/page.tsx`
- `server/routes/merchant.js`

---

### API: CSV Bulk Upload
#### Endpoints
- `POST /bulk-upload` (multipart/form-data with `file`)
- `GET /bulk-upload` (fetch batch upload history)
- `DELETE /bulk-upload/{batchId}?deleteProducts={boolean}`

#### Response (`POST /bulk-upload`)
```json
{
  "success": true,
  "message": "Products uploaded successfully!",
  "details": {
    "total": 50,
    "inserted": 50,
    "errors": []
  }
}
```

#### Used By
- `app/(dashboard)/admin/bulk-upload/page.tsx` -> `handleUpload()`
- `components/BulkUploadHistory.tsx` -> `fetchBatchHistory()`, `handleDeleteConfirm()`
- `server/routes/bulkUpload.js`

---

## 23. Notification APIs

### Endpoints
- `GET /api/notifications/{userId}` (with query filters: page, limit, read, type)
- `GET /api/notifications/{userId}/unread-count`
- `POST /api/notifications`
- `PUT /api/notifications/{id}` (body: `{ isRead: boolean }`)
- `POST /api/notifications/mark-read` (body: `{ notificationIds, userId }`)
- `DELETE /api/notifications/{id}` (body: `{ userId }`)
- `DELETE /api/notifications/bulk` (body: `{ notificationIds, userId }`)

#### Used By
- `lib/notification-api.ts` (`notificationApi`)
- `hooks/useNotifications.ts`
- `components/NotificationBell.tsx`
- `components/NotificationCard.tsx`
- `server/routes/notifications.js`

---

## 24. Internal / Proxy APIs

### Next.js Dynamic Reverse Proxy (`app/rest/[...path]/route.ts`)
- **Route:** `/rest/[...path]`
- **Methods:** `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`
- **Target URL Construction:** `${REST_API_URL}/${pathStr}${search}`
- **Special Rewrite:** Path `profile` is mapped to `sellers/profile`.
- **Automatic Authentication Injection:** If client does not provide an `Authorization` header, the proxy automatically acquires and injects an OFBiz bearer token using credentials from `OFBIZ_USER` and `OFBIZ_PASSWORD`.
- **Decompression Handling:** Supports upstream `gzip`, `deflate`, and `br` compression streams via Node `zlib`.
- **CORS Handling:** Enforces permissive CORS headers (`Access-Control-Allow-Origin: *`).

### Next.js Internal Route Handlers (`app/api/...`)
| Route | Method | Purpose / Upstream Target |
|---|---|---|
| `app/api/cart/route.ts` | GET, POST, DELETE | Proxies to `${REST_API_URL}/cart` with basic auth fallback |
| `app/api/CreateShippingAddress/route.ts` | POST | Normalizes payload and forwards to `${REST_API_URL}/CreateShippingAddress` |
| `app/api/getShippingAddress/route.ts` | GET | Proxies to `${REST_API_URL}/getShippingAddress` |
| `app/api/categories/route.ts` | GET, POST | Proxies to `${REST_API_URL}/categories` |
| `app/api/categories/[id]/route.ts` | GET, PUT, DELETE | Forwards to `${REST_API_URL}/categories/{id}` with Prisma DB fallback |
| `app/api/collections/route.ts` | GET, POST | Proxies to `${REST_API_URL}/collections` with `/zoho/collections` fallback |
| `app/api/collections/sync/route.ts` | POST | Forwards to `${REST_API_URL}/collections/sync` |
| `app/api/items/route.ts` | GET, POST | Forwards to `${REST_API_URL}/zoho/items` |
| `app/api/orders/route.ts` | GET, POST | Merges OFBiz `${REST_API_URL}/orders` with local Prisma records |
| `app/api/orders/[id]/route.ts` | GET, PUT, DELETE | Forwards to `${REST_API_URL}/orders/{id}` with Prisma fallback |
| `app/api/orders/sync/route.ts` | POST | Forwards to `${REST_API_URL}/orders/sync` |
| `app/api/order-product/route.ts` | POST | Persists order products to local database and OFBiz |
| `app/api/password/forgot/route.ts` | POST | Forwards to `${REST_API_URL}/password/forgot` |
| `app/api/password/reset/route.ts` | POST | Forwards to `${REST_API_URL}/password/reset` |
| `app/api/register/route.ts` | POST | Local user registration in Prisma MySQL database |
| `app/api/search/route.ts` | GET | Calls `itemsApi.getItems({ keyword, viewSize: "50" })` |
| `app/api/users/route.ts` | GET, POST | Local Prisma MySQL user management |
| `app/api/wishlist/route.ts` | GET, POST | Local Prisma MySQL wishlist management |
| `app/api/wishlist/[id]/route.ts` | GET, DELETE | Local Prisma MySQL wishlist operations |
| `app/api/wishlist/[id]/[productId]/route.ts` | DELETE | Local Prisma MySQL item removal |
| `app/api/zoho/status/route.ts` | GET | Proxies to `${REST_API_URL}/zoho/status` |
| `app/api/zoho/organizations/route.ts` | GET | Proxies to `${REST_API_URL}/zoho/organizations` |
| `app/api/zoho/sync/route.ts` | POST | Proxies to `${REST_API_URL}/zoho/sync` |

---

## Hardcoded API URLs Found

| File | Line | URL | Purpose / Context |
|---|---|---|---|
| `.env` | 1 | `https://192.168.1.42:8443/rest` | Primary backend REST API URL |
| `.env` | 2 | `https://192.168.1.42:8443/rest` | Public client REST API URL |
| `.env` | 9 | `http://localhost:3000` | NextAuth site URL |
| `.env` | 14 | `mysql://root:password@localhost:3306/electronics_ecommerce` | Prisma Database connection URL |
| `next.config.mjs` | 16 | `https://placehold.co` | Remote image pattern hostname for placeholder images |
| `server/app.js` | 84 | `http://localhost:` | CORS allowed origin prefix for development testing |
| `server/routes/docs.js` | 161 | `https://unpkg.com/swagger-ui-dist@5/swagger-ui.css` | Swagger UI stylesheet CDN |
| `server/routes/docs.js` | 165 | `https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js` | Swagger UI script CDN |
| `server/scripts/generate-product-template.js` | 40-91 | `https://images.unsplash.com/...` | Unsplash demo product images in template generator |
| `server/tests/test-bulk-upload-endpoint.js` | 53 | `https://example.com/test.jpg` | Mock image URL in bulk upload test |
| `utils/db.ts` | 6 | `mysql://root:password@localhost:3306/electronics_ecommerce` | Fallback database URL |
| `server/utills/db.js` | 14 | `mysql://root:password@localhost:3306/electronics_ecommerce` | Express server fallback database URL |

---

## API Authentication Matrix

| API / Endpoint Group | Auth Type | Token / Key | Header | Session Storage Source |
|---|---|---|---|---|
| `/storefront/*` | Public | None | None | None |
| `/sellers` | Public / Seller | Optional Bearer | `Authorization: Bearer <token>` | `localStorage.seller_access_token` |
| `/sellers/{slug}` | Public / Seller | Optional Bearer | `Authorization: Bearer <token>` | `localStorage.seller_access_token` |
| `/sellers/profile` | Seller | Bearer Token | `Authorization: Bearer <token>` | `localStorage.seller_access_token` |
| `/auth/seller/login` | Public | None | None | None |
| `/auth/seller/signup` | Public | None | None | None |
| `/auth/token` | System | Basic Auth | `Authorization: Basic <base64>` | `process.env.OFBIZ_USER` / `OFBIZ_PASSWORD` |
| `/auth/login` | Public | None | None | None |
| `/auth/signup` | Public | None | None | None |
| `/auth/logout` | Customer | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` |
| `/cart` (GET, POST, DELETE) | Customer | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` / `sessionStorage` |
| `/getShippingAddress` | Customer | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` / `sessionStorage` |
| `/CreateShippingAddress` | Customer | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` / `sessionStorage` |
| `/placeorder` | Customer | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` / `sessionStorage` |
| `/items` (GET) | Public / System | Optional Bearer | `Authorization: Bearer <token>` | `localStorage.access_token` |
| `/items` (POST, PUT, DELETE) | Seller / Admin | Bearer Token | `Authorization: Bearer <token>` | `localStorage.seller_access_token` |
| `/orders` (GET, PUT, DELETE) | Admin / Seller | Bearer Token | `Authorization: Bearer <token>` | `localStorage.seller_access_token` / `access_token` |
| `/orders/sync` | Admin | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` |
| `/users/*` | Admin | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` |
| `/merchants/*` | Admin | Bearer Token | `Authorization: Bearer <token>` | `localStorage.access_token` |
| `/bulk-upload/*` | Seller / Admin | Bearer Token | `Authorization: Bearer <token>` | `localStorage.seller_access_token` / `access_token` |
| `/api/wishlist/*` | Customer | User Identifier | None (Param/Body) | NextAuth Session / `localStorage.userLoginId` |
| `/api/notifications/*` | Customer | User Identifier | None (Param/Body) | NextAuth Session / `localStorage.userLoginId` |

---

## API Error Handling Matrix

| HTTP Status | Frontend Behavior | User Feedback | Session Handling |
|---|---|---|---|
| `400 Bad Request` | Parses validation error / message | Toast error: `data.error` / `data.message` | Preserved |
| `401 Unauthorized` | Handled centrally in `lib/api.ts` via `handleCustomerUnauthorized()` or `handleSellerUnauthorized()` | Toast error: `"Unauthorized: Session expired or invalid token"` | Clears `access_token`, `userLoginId`, `customer_user`, redirect to `/login?expired=true` or `/admin/login?expired=true` |
| `403 Forbidden` | Aborts action | Toast error: `"Forbidden: You do not have permission"` | Preserved |
| `404 Not Found` | Renders Next.js `notFound()` or empty array state | Toast error: `"Endpoint or resource not found"` / renders clean empty state | Preserved |
| `409 Conflict` | Catches duplicate or unique constraint | Toast error: `"Duplicate order detected"` / `"Store slug already in use"` | Preserved |
| `422 Unprocessable` | Parses detail array / validation errors | Toast errors for each field in `errorData.details` | Preserved |
| `429 Too Many Requests` | Rate limit protection triggered | Toast error: `"Too many requests. Please wait a moment and try again."` | Preserved |
| `500 Server Error` | Logs error to console | Toast error: `"Server error (500). Please try again shortly."` | Preserved |
| `502 / 503 Gateway` | Falls back to cached data or local state | Returns synthetic fallback response `{ ok: false, status: 503 }` | Preserved |
| `Network Error / Timeout` | Aborts via AbortController after 15s / 45s | Toast error: `"Network error occurred"` | Preserved |

---

## API Usage Map

```text
GET /storefront/{storeSlug}
   └── lib/storefrontApi.ts (getStorefront)
         └── app/[storeSlug]/page.tsx (SellerStorefrontPage)
         └── app/[storeSlug]/product/[productSlug]/page.tsx
         └── app/[storeSlug]/category/[categorySlug]/page.tsx
         └── app/[storeSlug]/collections/[collectionSlug]/page.tsx
         └── context/StoreContext.tsx (StoreProvider)

GET /sellers/{storeSlug}
   └── lib/storefrontApi.ts (getSellerDetails, getSellerProducts)
         └── app/[storeSlug]/page.tsx
         └── app/[storeSlug]/product/[productSlug]/page.tsx
         └── app/(dashboard)/admin/profile/page.tsx (fetchSellerDetails)

POST /auth/seller/login
   └── app/(dashboard)/admin/login/page.tsx (handleSubmit)

POST /auth/login
   └── app/login/page.tsx (handleSubmit)
   └── lib/auth.ts (NextAuth CredentialsProvider authorize)

GET /cart
   └── lib/cartApi.ts (fetchCart, getCart)
         └── app/checkout/page.tsx
         └── app/cart/page.tsx
         └── app/login/page.tsx

POST /cart
   └── lib/cartApi.ts (updateCart, addToCart)
         └── components/AddToCartSingleProductBtn.tsx
         └── components/BuyNowSingleProductBtn.tsx
         └── components/QuantityInputCart.tsx

GET /getShippingAddress
   └── lib/shippingApi.ts (getShippingAddresses)
         └── app/checkout/page.tsx (loadAddresses)

POST /CreateShippingAddress
   └── lib/shippingApi.ts (createShippingAddress)
         └── app/checkout/page.tsx (handleSaveNewAddress)

POST /placeorder
   └── app/checkout/page.tsx (handleSubmitOrder)

GET /items
   └── lib/itemsApi.ts (getItems)
         └── components/DashboardProductTable.tsx
         └── components/Products.tsx
         └── components/DynamicStorefront.tsx
         └── app/(dashboard)/admin/page.tsx
         └── app/api/search/route.ts

GET /products/by-category
   └── lib/itemsApi.ts (getProductsByCategory)
         └── components/DynamicStorefront.tsx
         └── components/CategoryMenu.tsx
         └── components/Products.tsx

GET /categories
   └── app/(dashboard)/admin/categories/page.tsx
   └── app/(dashboard)/admin/products/new/page.tsx
   └── components/DynamicStorefront.tsx

POST /bulk-upload
   └── app/(dashboard)/admin/bulk-upload/page.tsx (handleUpload)

GET /bulk-upload
   └── components/BulkUploadHistory.tsx (fetchBatchHistory)

DELETE /bulk-upload/{batchId}
   └── components/BulkUploadHistory.tsx (handleDeleteConfirm)
```

---

## Duplicate API Detection

| Endpoint Pattern | Duplicate Locations | Analysis & Primary Source of Truth |
|---|---|---|
| `GET /categories` | 1. `apiClient.get('/categories')`<br>2. `app/api/categories/route.ts`<br>3. `next.config.mjs` rewrite<br>4. `server/routes/category.js` | Direct calls via `apiClient.get('/categories')` resolve directly to authoritative backend `${REST_API_URL}/categories`. Next.js API route acts as a fallback proxy. |
| `GET /collections` | 1. `lib/collectionApi.ts`<br>2. `app/api/collections/route.ts`<br>3. `next.config.mjs` rewrite<br>4. `server/routes/zoho.js` | `lib/collectionApi.ts` calls `apiClient.request('/collections')`. `app/api/collections/route.ts` proxies to `${getBackendUrl()}/collections` with fallback to `/zoho/collections`. |
| `GET, POST, DELETE /cart` | 1. `lib/cartApi.ts`<br>2. `app/api/cart/route.ts`<br>3. `middleware.ts` rewrite | `lib/cartApi.ts` issues calls to `/cart`. Next.js `middleware.ts` rewrites JSON requests to `/api/cart`, which executes nodeRequest to `${getBackendUrl()}/cart`. |
| `GET /getShippingAddress` | 1. `lib/shippingApi.ts`<br>2. `app/api/getShippingAddress/route.ts`<br>3. `next.config.mjs` rewrite | Both routes target the OFBiz backend `/getShippingAddress`. |
| `POST /CreateShippingAddress` | 1. `lib/shippingApi.ts`<br>2. `app/api/CreateShippingAddress/route.ts`<br>3. `next.config.mjs` rewrites (`/CreateShippingAddres`, `/CreateShippingAddress`, `/createShippingAddress`) | `lib/shippingApi.ts` validates client-side required fields and posts to `/CreateShippingAddress`. |
| `POST /orders/sync` | 1. `lib/zohoApi.ts` (`syncZohoOrders`)<br>2. `components/AdminOrders.tsx`<br>3. `app/api/orders/sync/route.ts` | Upstream endpoint is `${REST_API_URL}/orders/sync`. |

---

## Unused API Detection

| Helper / Function | File | Target Endpoint | Status / Finding |
|---|---|---|---|
| `getStoreProducts()` | `lib/storefrontApi.ts` | `GET /storefront/:storeSlug/products` | Helper defined but storefront page retrieves products via `getStorefront` and `getSellerDetails` |
| `getStoreCategories()` | `lib/storefrontApi.ts` | `GET /storefront/:storeSlug/categories` | Defined in helper; storefront page uses `storefront.categories` from root package |
| `getStoreCollections()` | `lib/storefrontApi.ts` | `GET /storefront/:storeSlug/collections` | Defined in helper; storefront page uses `storefront.collections` from root package |
| `getStoreTheme()` | `lib/storefrontApi.ts` | `GET /storefront/:storeSlug/theme` | Defined in helper; storefront page uses `storefront.theme` from root package |
| `getStoreLayout()` | `lib/storefrontApi.ts` | `GET /storefront/:storeSlug/layout` | Defined in helper; storefront page uses `storefront.layout` from root package |
| `createNotification()` | `lib/notification-api.ts` | `POST /api/notifications` | Defined in notificationApi client, no active UI caller found in customer storefront |
| `bulkMarkAsRead()` | `lib/notification-api.ts` | `POST /api/notifications/mark-read` | Defined in notificationApi client, no active UI button |
| `bulkDeleteNotifications()` | `lib/notification-api.ts` | `DELETE /api/notifications/bulk` | Defined in notificationApi client, no active UI button |
| `deleteNotification()` | `lib/notification-api.ts` | `DELETE /api/notifications/:id` | Defined in notificationApi client, UI currently uses single update |
| `syncZohoItems()` | `server/routes/zoho.js` | `POST /rest/zoho/items/sync` | Backend route defined in Express, not called directly from React frontend |

---

## Commented / Legacy API Calls

| File | Line | Commented Code | Description / Legacy Purpose |
|---|---|---|---|
| `server/app.js` | 17 | `// const wishlistRouter = require('./routes/wishlist');` | Commented out Express wishlist router |
| `server/app.js` | 111 | `// app.use("/api/wishlist", wishlistLimiter);` | Disabled Express rate limiter for wishlist |
| `server/app.js` | 112 | `// app.use("/api/products", productLimiter);` | Disabled Express product rate limiter |
| `server/app.js` | 113 | `// app.use("/api/merchants", productLimiter);` | Disabled Express merchant rate limiter |
| `server/app.js` | 131 | `// app.use("/api/wishlist", wishlistRouter);` | Disabled Express wishlist route mounting |

---

## Complete Endpoint Inventory

### Public Storefront Endpoints
- `GET    /storefront/{storeSlug}`
- `GET    /storefront/{storeSlug}/products`
- `GET    /storefront/{storeSlug}/products/{productSlug}`
- `GET    /storefront/{storeSlug}/categories`
- `GET    /storefront/{storeSlug}/categories/{categorySlug}`
- `GET    /storefront/{storeSlug}/collections`
- `GET    /storefront/{storeSlug}/collections/{collectionSlug}`
- `GET    /storefront/{storeSlug}/theme`
- `GET    /storefront/{storeSlug}/layout`

### Seller Endpoints
- `GET    /sellers`
- `GET    /sellers/{storeSlug}`
- `POST   /sellers/profile`
- `POST   /auth/seller/login`
- `POST   /auth/seller/signup`

### Customer Authentication Endpoints
- `POST   /auth/login`
- `POST   /auth/signup`
- `POST   /auth/logout`
- `POST   /auth/token`
- `POST   /password/forgot`
- `POST   /password/reset`
- `POST   /api/register`

### Product & Catalog Endpoints
- `GET    /items`
- `GET    /items/{productId}`
- `POST   /items`
- `PUT    /items/{productId}`
- `DELETE /items/{productId}`
- `GET    /products/by-category`
- `GET    /slugs/{slug}`
- `GET    /images/{productId}`
- `POST   /main-image`

### Category Endpoints
- `GET    /categories`
- `POST   /categories`
- `GET    /categories/{id}`
- `PUT    /categories/{id}`
- `DELETE /categories/{id}`
- `POST   /zoho/categories/sync`

### Collection Endpoints
- `GET    /collections`
- `POST   /collections`
- `POST   /collections/sync`
- `POST   /zoho/collections/sync`

### Cart Endpoints
- `GET    /cart`
- `POST   /cart`
- `DELETE /cart`

### Shipping Address Endpoints
- `GET    /getShippingAddress`
- `POST   /CreateShippingAddress`

### Order Endpoints
- `POST   /placeorder`
- `GET    /orders`
- `POST   /orders`
- `GET    /orders/{id}`
- `PUT    /orders/{id}`
- `DELETE /orders/{id}`
- `POST   /orders/sync`
- `GET    /order-product/{id}`
- `POST   /api/order-product`

### Customer Profile & User Endpoints
- `GET    /users/email/{emailOrIdentifier}`
- `GET    /users`
- `POST   /users`
- `GET    /users/{id}`
- `PUT    /users/{id}`
- `DELETE /users/{id}`

### Wishlist Endpoints
- `GET    /api/wishlist/{userId}`
- `POST   /api/wishlist`
- `DELETE /api/wishlist/{userId}/{productId}`
- `DELETE /api/wishlist/{id}`

### Zoho Integration Endpoints
- `GET    /zoho/status`
- `GET    /zoho/organizations`
- `POST   /zoho/sync`
- `POST   /zoho/products/sync`
- `POST   /zoho/categories/sync`
- `GET    /zoho/connect`
- `POST   /zoho/disconnect`
- `POST   /zoho/import`

### Bulk Upload Endpoints
- `POST   /bulk-upload`
- `GET    /bulk-upload`
- `DELETE /bulk-upload/{batchId}`

### Merchant Endpoints
- `GET    /merchants`
- `GET    /merchants/{id}`
- `POST   /merchants`
- `PUT    /merchants/{id}`
- `DELETE /merchants/{id}`

### Notification Endpoints
- `GET    /api/notifications/{userId}`
- `GET    /api/notifications/{userId}/unread-count`
- `POST   /api/notifications`
- `PUT    /api/notifications/{id}`
- `POST   /api/notifications/mark-read`
- `DELETE /api/notifications/{id}`
- `DELETE /api/notifications/bulk`

### Search Endpoints
- `GET    /api/search`

### Reverse Proxy Endpoint
- `ALL    /rest/[...path]`

---

## 34. API Dependency Flow

```text
Storefront Landing Page
   │
   ├──> GET /storefront/{storeSlug}
   └──> GET /sellers/{storeSlug}
             │
             ├──> Catalog Display (data.products & data.categories)
             │
             ├──> Product Detail
             │       └──> GET /storefront/{storeSlug}/products/{productSlug}
             │       └──> GET /images/{productId}
             │
             ├──> Customer Login / Auth
             │       └──> POST /auth/login
             │
             ├──> Cart Operations
             │       ├──> GET /cart
             │       └──> POST /cart
             │
             ├──> Checkout Flow
             │       ├──> GET /users/email/{userIdentifier}
             │       ├──> GET /getShippingAddress
             │       ├──> (Optional) POST /CreateShippingAddress
             │       ├──> Payment Method Selection (UI State Only - No Payment API)
             │       └──> POST /placeorder
             │               │
             │               ├──> DELETE /cart (Clear Cart)
             │               └──> Order Confirmation Screen
             │
             └──> Order Management (Admin/Seller)
                     ├──> GET /orders
                     ├──> GET /orders/{id}
                     └──> POST /orders/sync
```
