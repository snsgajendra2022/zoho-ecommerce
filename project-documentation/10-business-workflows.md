# 10. Business Workflows

## 1. Multi-Tenant Storefront Resolution Workflow

```mermaid
flowchart TD
    Req["Incoming Request: /{firstSegment}/..."] --> Reserved{"RESERVED_SLUGS.has(firstSegment)?"}
    Reserved -->|Yes| AppRoutes["Route to Standard App Page<br/>(/admin, /shop, /cart, /login, /api, /rest, ...)"]
    Reserved -->|No| TenantMatch["app/[storeSlug]/page.tsx & StoreRootProvider"]

    TenantMatch --> FetchStore["SSR: getStorefront(storeSlug)<br/>Fallback: getSellerDetails(storeSlug)"]
    FetchStore --> Found{"Store Exists &<br/>status === ACTIVE?"}
    Found -->|No| NotFound["Return HTTP 404 (notFound())"]
    Found -->|Yes| Hydrate["StoreRootProvider caches storefront,<br/>theme, layout, navigation, banners"]

    Hydrate --> SubRoutes{"Sub-route?"}
    SubRoutes -->|"/{storeSlug}"| StoreHome["Seller Storefront Home"]
    SubRoutes -->|"/{storeSlug}/category/{catSlug}"| StoreCat["Store Category Page"]
    SubRoutes -->|"/{storeSlug}/collections/{colSlug}"| StoreCol["Store Collection Page"]
    SubRoutes -->|"/{storeSlug}/product/{prodSlug}"| StoreProd["Store Product Detail"]
    SubRoutes -->|"/{storeSlug}/cart"| StoreCart["Store-Scoped Cart"]
    SubRoutes -->|"/{storeSlug}/checkout"| StoreCheckout["Store-Scoped Checkout"]
    SubRoutes -->|"/{storeSlug}/order-success/{id}"| StoreSuccess["Store-Scoped Order Success"]
```
*(Source: [diagrams/multi-tenant-flow.mmd](./diagrams/multi-tenant-flow.mmd))*

1. Every incoming tenant URL extracts `storeSlug` from `params`.
2. `isReservedSlug(storeSlug)` prevents reserved system paths (`admin`, `api`, `rest`, `shop`, `cart`, `checkout`, `login`, `register`, etc.) from being treated as stores.
3. `app/[storeSlug]/page.tsx` calls `getStorefront(storeSlug)` (with fallback to `getSellerDetails(storeSlug)`).
4. If no store is found or `store.status.toUpperCase() !== "ACTIVE"`, Next.js `notFound()` renders the 404 page.
5. `deduplicateProducts()` merges featured, latest, and general store products by `productId || id || sku`.

---

## 2. Cart & Checkout Order Workflow

### 2.1 Cart Sync Workflow

```mermaid
flowchart TD
    Start(["User Opens Cart Page<br/>/cart or /{storeSlug}/cart"]) --> CheckAuth{"isCustomerAuthenticated<br/>or NextAuth session?"}
    CheckAuth -->|No| ShowUnauth["Render Sign-In Prompt<br/>Link to /login?callbackUrl=..."]
    CheckAuth -->|Yes| FetchCart["cartApi.fetchCart(storeSlug)<br/>GET /storefront/{storeSlug}/cart or GET /cart"]

    FetchCart --> ResStatus{"HTTP Status?"}
    ResStatus -->|401| ShowUnauth
    ResStatus -->|Error| ShowError["Render Error Banner + Retry Button"]
    ResStatus -->|200 OK| HasItems{"items.length > 0?"}

    HasItems -->|No| EmptyCart["Clear store slice in Zustand<br/>Render Empty Cart State"]
    HasItems -->|Yes| SyncZustand["Normalize & Sync to useProductStore<br/>setCartItems(mapped, storeSlug)"]

    SyncZustand --> UserAction{"User Action?"}
    UserAction -->|"+ / - Quantity"| UpdateQty["cartApi.updateCart(productId, qty, storeSlug)<br/>POST /storefront/{storeSlug}/cart"]
    UserAction -->|"Remove Item"| RemoveItem["cartApi.updateCart(productId, 0, storeSlug)<br/>removeFromCart()"]
    UserAction -->|"Proceed to Checkout"| GoCheckout["Navigate to /{storeSlug}/checkout or /checkout"]

    UpdateQty --> Refresh["Recalculate Totals & Update UI"]
    RemoveItem --> Refresh
```
*(Source: [diagrams/cart-workflow.mmd](./diagrams/cart-workflow.mmd))*

### 2.2 Order Placement Sequence

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer (CheckoutModule)
    participant S as Shipping API
    participant O as Order API (storefrontApi)
    participant Z as useProductStore (Zustand)
    participant B as OFBiz Backend

    C->>O: getStoreCheckout(storeSlug)
    O->>B: GET /storefront/{storeSlug}/checkout
    B-->>C: Cart items + saved shippingAddresses

    alt Customer adds new address
        C->>S: createStoreShippingAddress(storeSlug, form)
        S->>B: POST /storefront/{storeSlug}/shipping-address
        B-->>C: Created address with addressId
    end

    C->>C: Validate Contact Form + Address + Payment Method (UPI/Card/COD)
    C->>O: placeStoreOrder(storeSlug, { addressId, notes, name, email })
    O->>B: POST /storefront/{storeSlug}/placedorder
    B-->>O: 200 OK { orderId, order, orderSuccessPath }
    O-->>C: Order Confirmed

    C->>Z: clearStoreCart(storeSlug) or clearCart()
    C->>C: Redirect to /{storeSlug}/order-success/{orderId}
    C->>O: getStoreOrderSuccess(storeSlug, orderId)
    O->>B: GET /storefront/{storeSlug}/order-success/{orderId}
    B-->>C: Full order receipt & shipping summary
```
*(Source: [diagrams/order-workflow.mmd](./diagrams/order-workflow.mmd))*

---

## 3. Zoho Commerce & Bulk Catalog Workflow
1. **Organization Discovery**: Seller opens `/admin/zoho`; frontend calls `GET /zoho/status` and `GET /zoho/organizations`, storing the active `organizationId` in `localStorage.zoho_organization_id`.
2. **Entity Synchronization (`lib/zohoApi.ts`)**:
   - `syncZohoCategories(orgId)` → `POST /zoho/categories/sync`
   - `syncZohoProducts(orgId)` → `POST /zoho/products/sync`
   - `syncZohoCollections(orgId)` → `POST /collections/sync`
   - `syncZohoOrders(orgId)` → `POST /orders/sync`
3. **Bulk CSV Product Upload (`/admin/bulk-upload`)**: Parses CSV templates (`bulk-upload-example.csv`, `product-template.csv`), validates required product fields (`productId`, `name`, `price`, `sku`), submits batch items to backend, and logs history in `components/BulkUploadHistory.tsx`.

---

## Related Sections
- [07. API Documentation](./07-api-documentation.md)
- [09. User Journeys](./09-user-journeys.md)
- [06. Module Documentation](./06-module-documentation/)
