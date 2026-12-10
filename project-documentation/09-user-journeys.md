# 09. User Journeys (End-to-End QA & Functional Flows)

This document maps the complete end-to-end journeys for **Customers**, **Sellers / Admins**, and **Platform Visitors** so QA testers can execute full-flow verification without missing any step.

---

## 1. Customer Journey Flow

```mermaid
flowchart LR
    A["1. Landing / Storefront<br/>(/ or /{storeSlug})"] --> B["2. Browse Catalog<br/>(/shop, /search, /{storeSlug}/category/*)"]
    B --> C["3. Product Detail<br/>(/product/[slug] or /{storeSlug}/product/[slug])"]
    C --> D{"Action?"}
    D -->|"Add to Wishlist"| E["Wishlist (/wishlist)<br/>Zustand + Sync"]
    D -->|"Add to Cart"| F["Cart (/cart or /{storeSlug}/cart)<br/>POST /storefront/{storeSlug}/cart"]
    D -->|"Buy Now"| G{"Authenticated?"}
    G -->|No| H["Save pending_buy_now<br/>Redirect to /login"]
    H --> I["Login (/login)"]
    I --> J["Checkout"]
    G -->|Yes| J
    F --> J["Checkout<br/>(/checkout or /{storeSlug}/checkout)"]
    J --> K["Select/Create Shipping Address<br/>POST /storefront/{storeSlug}/shipping-address"]
    K --> L["Select Payment Method<br/>(UPI / Card / COD)"]
    L --> M["Place Order<br/>POST /storefront/{storeSlug}/placedorder"]
    M --> N["Order Confirmation<br/>(/order-success/{orderId})"]
    N --> O["Track Orders<br/>(/orders)"]
```
*(Source: [diagrams/customer-journey.mmd](./diagrams/customer-journey.mmd))*

### Step-by-Step Customer QA Checklist
1. **Discovery**: Visit `/` (Platform Landing Page) or a merchant storefront `/{storeSlug}` (e.g., `/kartikk`).
2. **Catalog & Search**: Navigate to `/shop` or use the header search bar (`/search?search=...`). Verify sticky header activates when scrolling > 80px and resets at ≤ 10px.
3. **Product Inspection**: Click any product card to open `/product/[productSlug]` or `/{storeSlug}/product/[productSlug]`. Verify image gallery, price, stock status, and tabs.
4. **Registration & Login**:
   - Register at `/register` (`POST /auth/signup`), then log in at `/login` (`POST /auth/login` + NextAuth).
   - Optionally test `/forgot-password` two-step token request & reset.
5. **Cart & Wishlist**:
   - Add product to wishlist (`/wishlist`) and cart (`/cart` or `/{storeSlug}/cart`).
   - Adjust quantities (`+` / `-`) and verify total recalculates and persists via `POST /storefront/{storeSlug}/cart`.
6. **Checkout & Order Placement**:
   - Proceed to `/checkout` (or `/{storeSlug}/checkout`).
   - Fill contact details, add/select a shipping address (`POST /storefront/{storeSlug}/shipping-address`), select a payment method (`UPI`, `Credit / Debit Card`, or `Cash on Delivery`), and click **Place Order**.
   - Verify redirect to `/{storeSlug}/order-success/{orderId}` (or `/checkout/success?orderId=...`) and cart cleared for that store.
7. **Order Tracking**: Visit `/orders` to verify the placed order appears in history.

---

## 2. Seller / Admin Journey Flow

```mermaid
flowchart TD
    A["1. Seller Registration<br/>(/admin/register)<br/>POST /auth/signup"] --> B["2. Redirect to Login<br/>(/admin/login)<br/>(No Auto-Login)"]
    B --> C["3. Seller Login<br/>POST /auth/seller/login<br/>setSellerSession()"]
    C --> D["4. Admin Dashboard<br/>(/admin)<br/>KPIs & Quick Actions"]

    D --> E["5a. Connect Zoho Commerce<br/>(/admin/zoho)<br/>Sync Orgs, Categories, Products, Orders"]
    D --> F["5b. Manage Catalog<br/>Products (/admin/products)<br/>Bulk Upload (/admin/bulk-upload)<br/>Categories & Collections"]
    D --> G["5c. Customize Storefront<br/>Banners (/admin/banners)<br/>Theme Studio (/admin/theme/*)"]
    D --> H["5d. Fulfill Orders<br/>(/admin/orders)<br/>Inspect & Manage Orders"]
    D --> I["5e. Store Profile<br/>(/admin/profile)<br/>View Public Storefront /{storeSlug}"]
```
*(Source: [diagrams/seller-journey.mmd](./diagrams/seller-journey.mmd))*

### Step-by-Step Seller QA Checklist
1. **Guard Check**: Visit `/admin` while logged out → verify immediate redirect to `/admin/login?redirect=%2Fadmin`.
2. **Seller Registration**: Visit `/admin/register`, fill Store Name, First/Last Name, Username, User Login ID, Email, Password + Confirm Password. Submit → verify toast `"Registration successful. Please log in with your credentials."` and redirect to `/admin/login` (NO auto-login).
3. **Seller Login**: Log in at `/admin/login` → verify `seller_access_token` and `seller_slug` stored in `localStorage` and redirect to `/admin`.
4. **Catalog Setup**:
   - Create a category (`/admin/categories/new`).
   - Create a product (`/admin/products/new`) or import CSV via `/admin/bulk-upload`.
   - Create/sync collections (`/admin/collections`).
5. **Storefront Customization**:
   - Add a promotional banner in `/admin/banners` and verify it renders on `/{storeSlug}`.
   - Adjust colors/layout/header/footer in `/admin/theme` and preview via `/admin/theme/preview`.
6. **Zoho Sync & Orders**:
   - Check connection & trigger syncs in `/admin/zoho`.
   - Inspect customer orders in `/admin/orders` and `/admin/orders/[id]`.

---

## Related Sections
- [05. Authentication Workflow](./05-authentication-workflow.md)
- [10. Business Workflows](./10-business-workflows.md)
- [06. Module Documentation](./06-module-documentation/)
