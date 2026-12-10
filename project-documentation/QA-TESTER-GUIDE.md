# QA Tester Guide & End-to-End Test Plan — Zoho Multi-Commerce

> **Purpose**: This document is designed specifically for **QA Testing**. It combines **all visual flowcharts**, **real UI screenshots**, and **39 structured test cases (TC-01 to TC-39)** so a tester can verify every Customer, Storefront, and Seller/Admin module end-to-end.

---

## 1. Testing Environment & Prerequisites

| Item | Details |
|---|---|
| **Frontend URL** | `http://localhost:3000` (or staging URL) |
| **Backend Server** | Apache OFBiz REST API (`https://192.168.1.42:8443/rest/`) — *Must be running for Login, Cart, Checkout, and Admin tests* |
| **Test Viewports** | Desktop (`1440×900`) and Mobile (`390×844`) |
| **Test Credentials** | Obtain Customer & Seller login credentials separately from the project lead |

---

## 2. Complete Workflow Flowcharts

### 2.1 Overall Application Navigation Flow

```mermaid
flowchart TD
    Start([User Visits Application]) --> RouteCheck{Route Type?}

    RouteCheck -->|"/"| Landing["Platform Landing Page"]
    RouteCheck -->|"/shop, /product, /search"| GlobalCatalog["Global Storefront Catalog"]
    RouteCheck -->|"/{storeSlug}/*"| ReservedCheck{Reserved Route?}
    RouteCheck -->|"/login, /register, /forgot-password"| CustomerAuth["Customer Auth Flow"]
    RouteCheck -->|"/admin/*"| AdminGuard{Seller Logged In?}

    ReservedCheck -->|No| TenantStore["Multi-Tenant Storefront (/{storeSlug})"]
    ReservedCheck -->|Yes| DedicatedRoute["Dedicated App Route (/cart, /checkout, /wishlist, /orders)"]

    TenantStore --> TenantStatus{Store ACTIVE?}
    TenantStatus -->|No| NotFound["404 Not Found"]
    TenantStatus -->|Yes| RenderStore["Render Storefront (Banners, Categories, Products)"]

    RenderStore --> ShopActions["Browse / Search / Cart / Wishlist"]
    GlobalCatalog --> ShopActions

    ShopActions --> CartPage["Cart Page (/cart or /{storeSlug}/cart)"]
    CartPage --> AuthCheckCart{Customer Logged In?}
    AuthCheckCart -->|No| CustomerAuth
    AuthCheckCart -->|Yes| CheckoutPage["Checkout (/checkout or /{storeSlug}/checkout)"]
    CheckoutPage --> PlaceOrder["Place Order"]
    PlaceOrder --> OrderSuccess["Order Success (/order-success/{orderId})"]

    AdminGuard -->|No| RedirectSellerLogin["Redirect to /admin/login"]
    AdminGuard -->|Yes| AdminModule["Seller Admin Portal (/admin/*)"]
```

---

### 2.2 Customer Shopping & Order Journey

```mermaid
flowchart LR
    A["1. Landing / Storefront<br/>(/ or /{storeSlug})"] --> B["2. Browse Catalog<br/>(/shop, /search, /{storeSlug}/category/*)"]
    B --> C["3. Product Detail<br/>(/product/[slug] or /{storeSlug}/product/[slug])"]
    C --> D{"Action?"}
    D -->|"Add to Wishlist"| E["Wishlist (/wishlist)"]
    D -->|"Add to Cart"| F["Cart (/cart or /{storeSlug}/cart)"]
    D -->|"Buy Now"| G{"Logged In?"}
    G -->|No| H["Redirect to /login"]
    H --> I["Login (/login)"]
    I --> J["Checkout"]
    G -->|Yes| J
    F --> J["Checkout<br/>(/checkout or /{storeSlug}/checkout)"]
    J --> K["Add/Select Shipping Address"]
    K --> L["Select Payment (UPI / Card / COD)"]
    L --> M["Place Order"]
    M --> N["Order Success (/order-success/{orderId})"]
    N --> O["Order History (/orders)"]
```

---

### 2.3 Multi-Tenant Storefront Resolution Flow

```mermaid
flowchart TD
    Req["Incoming URL: /{storeSlug}/..."] --> Reserved{"System Reserved Slug?<br/>(admin, shop, cart, login, etc.)"}
    Reserved -->|Yes| AppRoutes["Load Standard Platform Route"]
    Reserved -->|No| FetchStore["Fetch Storefront Data"]
    FetchStore --> Found{"Store Exists & ACTIVE?"}
    Found -->|No| NotFound["Show 404 Page Not Found"]
    Found -->|Yes| SubRoutes{"Sub-route?"}
    SubRoutes -->|"/{storeSlug}"| StoreHome["Merchant Home"]
    SubRoutes -->|"/{storeSlug}/category/{cat}"| StoreCat["Store Category"]
    SubRoutes -->|"/{storeSlug}/collections/{col}"| StoreCol["Store Collection"]
    SubRoutes -->|"/{storeSlug}/product/{prod}"| StoreProd["Store Product Detail"]
    SubRoutes -->|"/{storeSlug}/cart"| StoreCart["Store-Scoped Cart"]
    SubRoutes -->|"/{storeSlug}/checkout"| StoreCheckout["Store-Scoped Checkout"]
    SubRoutes -->|"/{storeSlug}/order-success/{id}"| StoreSuccess["Store Order Confirmation"]
```

---

### 2.4 Shopping Cart Workflow

```mermaid
flowchart TD
    Start(["User Opens Cart Page"]) --> CheckAuth{"Customer Logged In?"}
    CheckAuth -->|No| ShowUnauth["Show Sign-In Prompt -> /login"]
    CheckAuth -->|Yes| FetchCart["Fetch Cart from Backend"]

    FetchCart --> ResStatus{"Response?"}
    ResStatus -->|401| ShowUnauth
    ResStatus -->|Error| ShowError["Show Error Banner + Retry"]
    ResStatus -->|200 OK| HasItems{"Cart Has Items?"}

    HasItems -->|No| EmptyCart["Show Empty Cart State"]
    HasItems -->|Yes| RenderItems["Display Items, Prices & Subtotal"]

    RenderItems --> UserAction{"User Action?"}
    UserAction -->|"+ / - Quantity"| UpdateQty["Update Quantity via API"]
    UserAction -->|"Remove Item"| RemoveItem["Remove Item (qty = 0)"]
    UserAction -->|"Proceed to Checkout"| GoCheckout["Navigate to Checkout"]

    UpdateQty --> RenderItems
    RemoveItem --> RenderItems
```

---

### 2.5 Checkout & Order Placement Flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant UI as Checkout Page
    participant API as Backend API

    C->>UI: Open /checkout or /{storeSlug}/checkout
    UI->>API: Load Cart & Saved Shipping Addresses
    API-->>UI: Return Cart Summary + Addresses

    alt Customer adds new address
        C->>UI: Fill Address1, City, Postal Code & Save
        UI->>API: POST shipping-address
        API-->>UI: New Address Created & Selected
    end

    C->>UI: Fill Contact Info + Select Payment (UPI / Card / COD)
    C->>UI: Click Place Order
    UI->>API: POST placedorder
    API-->>UI: 200 OK { orderId }
    UI->>UI: Clear Store Cart & Redirect to Order Success
    UI->>API: Fetch Order Confirmation Receipt
    API-->>C: Display Order ID, Items & Shipping Details
```

---

### 2.6 Customer & Seller Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant P as Auth Page
    participant API as Backend API

    rect rgb(235, 245, 255)
        Note over U,API: Customer Login (/login)
        U->>P: Enter Email/Username + Password
        P->>API: POST /auth/login
        API-->>P: 200 OK { access_token }
        P-->>U: Save Customer Session -> Redirect to Store/Checkout
    end

    rect rgb(255, 245, 235)
        Note over U,API: Seller Registration (/admin/register) - NO Auto-Login
        U->>P: Fill Store Name + Personal + Password Details
        P->>API: POST /auth/signup
        API-->>P: 200 OK
        P-->>U: Toast: "Registration successful. Please log in." -> Redirect to /admin/login
    end

    rect rgb(235, 255, 240)
        Note over U,API: Seller Login (/admin/login)
        U->>P: Enter Seller Credentials
        P->>API: POST /auth/seller/login
        API-->>P: 200 OK { access_token, slug, storeName }
        P-->>U: Save Seller Session -> Redirect to /admin
    end
```

---

### 2.7 Seller / Admin Portal Flow

```mermaid
flowchart TD
    A["1. Seller Registration (/admin/register)"] -->|"No Auto-Login"| B["2. Redirect to /admin/login"]
    B --> C["3. Manual Seller Login"]
    C --> D["4. Admin Dashboard (/admin)"]
    D --> E["Connect Zoho Commerce (/admin/zoho)"]
    D --> F["Manage Products & Bulk CSV (/admin/products, /bulk-upload)"]
    D --> G["Manage Categories & Collections"]
    D --> H["Manage Banners (/admin/banners) & Theme (/admin/theme)"]
    D --> I["Process Orders (/admin/orders)"]
```

---

## 3. UI Screenshots & Module Test Cases

### Module A: Landing Page (`/`)

![Platform Landing Page](./screenshots/landing-page.png)
*Figure 1: Platform Landing Page (`/`) — Verify `LandingHeader`, Hero CTAs, and SaaS overview.*

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-01** | Landing page load | Open `/` in browser | Page loads cleanly (HTTP 200), `LandingHeader` is visible, storefront `Header` is hidden | ☐ |
| **TC-02** | Navigation & CTAs | Click **Create Your Store**, **Sign In**, and FAQ accordions | CTAs route to `/admin/register` and `/admin/login`; FAQ items expand/collapse smoothly | ☐ |

---

### Module B: Storefront, Sticky Header & Mobile Menu (`/{storeSlug}`, `/shop`)

![Merchant Storefront](./screenshots/storefront-home.png)
*Figure 2: Storefront view (`/{storeSlug}`) — Verify merchant branding, search bar, wishlist/cart/user icons, and 404 state for unprovisioned/inactive stores.*

![Fixed Header on Scroll](./screenshots/header-fixed-scroll.png)
*Figure 3: Sticky Header — Verify header locks smoothly at `top: 0` after scrolling down > 80px.*

![Mobile Menu Open](./screenshots/mobile-menu-open.png)
*Figure 4: Mobile Navigation Drawer (`390×844` viewport) — Verify hamburger menu opens cleanly.*

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-03** | Active storefront | Visit `/{storeSlug}` (an active store slug) | Store name, banners, categories, and store products load | ☐ |
| **TC-04** | Invalid/inactive store | Visit `/nonexistent-store-123` | Friendly 404 Page Not Found renders (no crash) | ☐ |
| **TC-05** | Sticky header on scroll | On `/shop` or `/{storeSlug}`, scroll down > 100px, then scroll up, then return to top (`0px`) | Header locks smoothly at `top: 0` when scrolling down/up without page content jumping; restores at top (`<= 10px`) | ☐ |
| **TC-06** | Mobile responsive menu | Resize viewport to `390×844` and tap the hamburger menu icon | Mobile drawer opens with working category, search, cart, wishlist, and account links | ☐ |

---

### Module C: Shop Catalog, Search & Product Detail (`/shop`, `/search`, `/product/[slug]`)

![Shop Catalog](./screenshots/shop-catalog.png)
*Figure 5: Global Shop Catalog (`/shop`) — Verify sidebar filters, sort dropdown, and product grid / empty state.*

![Search Page](./screenshots/search-page.png)
*Figure 6: Search Results (`/search?search=...`) — Verify keyword search results and empty state handling.*

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-07** | Catalog filters & sort | Open `/shop`, toggle In Stock / Out of Stock, change price slider, select Sort By | Product grid updates to match filters & sort order | ☐ |
| **TC-08** | Keyword search | Type a keyword in header search bar and press Enter | Navigates to `/search?search=...` (or `/{storeSlug}?search=...`) and shows matching items or clean empty state | ☐ |
| **TC-09** | Product detail view | Click any product card | Opens `/product/[slug]` (or `/{storeSlug}/product/[slug]`) showing gallery, price, stock badge, and tabs | ☐ |
| **TC-10** | Add to Cart | On Product Detail, set quantity = 2 and click **Add to Cart** | Success toast appears and header Cart icon badge increments by 2 | ☐ |
| **TC-11** | Buy Now (Logged Out) | While logged out, click **Buy Now** on a product | Redirects to `/login`; after logging in, item is added to cart and user lands on Checkout | ☐ |

---

### Module D: Customer Authentication (`/login`, `/register`, `/forgot-password`)

![Customer Login](./screenshots/customer-login.png)
*Figure 7: Customer Sign-In (`/login`) — Verify email/username input, password toggle, Remember Me, and Google OAuth.*

![Customer Register](./screenshots/customer-register.png)
*Figure 8: Customer Registration (`/register`) — Verify all 5 password strength rules and confirm password match.*

![Forgot Password](./screenshots/forgot-password.png)
*Figure 9: Two-Step Password Reset (`/forgot-password`) — Verify Step 1 token request and Step 2 reset.*

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-12** | Customer registration | Open `/register`, test weak password, then fill valid details & matching password | Weak password blocked by validation rules; valid submit registers account | ☐ |
| **TC-13** | Customer login (invalid) | On `/login`, submit empty fields or wrong password | Validation/error toast displays; stays on `/login` | ☐ |
| **TC-14** | Customer login (valid) | On `/login`, submit valid customer credentials | Success toast, `HeaderUserMenu` shows logged-in user, redirects to previous page or `/` | ☐ |
| **TC-15** | Forgot password | Open `/forgot-password`, enter User ID/Email (Step 1), then enter reset token + new password (Step 2) | Step 1 generates token and advances to Step 2; Step 2 resets password | ☐ |

---

### Module E: Wishlist, Cart, Checkout & Orders (`/wishlist`, `/cart`, `/checkout`, `/orders`)

![Wishlist Page](./screenshots/wishlist-page.png)
*Figure 10: Wishlist (`/wishlist`) — Verify saved items list and empty state.*

![Shopping Cart](./screenshots/cart-page.png)
*Figure 11: Shopping Cart (`/cart`) — Verify logged-out sign-in prompt, item list, quantity `+`/`-`, and subtotal.*

![Order Confirmation](./screenshots/order-success-page.png)
*Figure 12: Order Confirmation (`/checkout/success` / `/{storeSlug}/order-success/{orderId}`) — Verify Order Reference, Copy ID button, 3-step progress, and Continue Shopping.*

![My Orders](./screenshots/orders-page.png)
*Figure 13: Customer Orders (`/orders`) — Verify auth prompt when logged out and order history table when logged in.*

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-16** | Wishlist add/remove | Click heart icon on product card, open `/wishlist`, then remove item | Header heart count increments/decrements; item appears and disappears cleanly | ☐ |
| **TC-17** | Cart (Logged Out) | Visit `/cart` without logging in | Clean sign-in prompt renders with link to `/login` (no crash) | ☐ |
| **TC-18** | Cart quantity & remove | Log in, open `/cart`, click `+` / `-` and Remove | Item quantity, line subtotal, and cart total update and persist after refresh | ☐ |
| **TC-19** | Checkout: New Address | On `/checkout` (or `/{storeSlug}/checkout`), open New Address form, test blank submit, then fill valid address | Blank required fields (`Address1`, `City`, `Postal Code`) show validation error; valid address saves and becomes selectable | ☐ |
| **TC-20** | Checkout: Payment validation | Click **Place Order** without choosing UPI / Card / COD | Payment error message appears; order is not submitted | ☐ |
| **TC-21** | Place Order & Success | Select address + payment method (e.g. COD) and click **Place Order** | Redirects to `/{storeSlug}/order-success/{orderId}` (or `/checkout/success?orderId=...`), displays Order ID with Copy button, and clears store cart | ☐ |
| **TC-22** | Customer Order History | Open `/orders` after placing order | Newly placed order appears with status, date, and total | ☐ |

---

### Module F: Seller / Admin Authentication (`/admin/register`, `/admin/login`)

![Seller Registration](./screenshots/seller-register.png)
*Figure 14: Seller Registration (`/admin/register`) — Verify Store Name, User Login ID, and No Auto-Login redirect to `/admin/login`.*

![Seller Login](./screenshots/seller-login.png)
*Figure 15: Seller Login (`/admin/login`) — Verify seller sign-in form and redirect to `/admin`.*

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-23** | Admin route guard | While logged out, open `/admin` or `/admin/products` directly | Immediately redirects to `/admin/login?redirect=...` | ☐ |
| **TC-24** | Seller Registration (**Critical: No Auto-Login**) | Open `/admin/register`, fill Store Name, First/Last Name, Username, User Login ID, Email, Password, Confirm Password, click Register | Shows toast *"Registration successful. Please log in with your credentials."* and redirects to `/admin/login`. **Must NOT auto-login to `/admin`.** | ☐ |
| **TC-25** | Seller Manual Login | On `/admin/login`, enter registered seller credentials and click Sign In | Logs in, saves `seller_access_token` & `seller_slug`, and redirects to `/admin` | ☐ |
| **TC-26** | Seller Logout | Click Logout in `DashboardSidebar` | Clears seller session and redirects to `/admin/login`; pressing Back cannot access `/admin` | ☐ |

---

### Module G: Admin Portal Modules (`/admin/*`)
*(Note: Requires active OFBiz backend at `192.168.1.42:8443` and authenticated Seller session.)*

| TC ID | Module / Route | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-27** | Dashboard (`/admin`) | Log in and inspect Dashboard | KPI cards, recent orders, Zoho connection badge, and time filters (`7d`, `30d`, `90d`, `1y`) work | ☐ |
| **TC-28** | Products (`/admin/products`) | Search products, create product (`/new`), edit product (`/[id]`) | Created/updated product appears in table and on public storefront | ☐ |
| **TC-29** | Bulk Upload (`/admin/bulk-upload`) | Upload `product-template-ready.csv` or `bulk-upload-example.csv` | Valid rows import into catalog and appear in `BulkUploadHistory`; invalid CSV rows show clear errors | ☐ |
| **TC-30** | Categories (`/admin/categories`) | Create a category (`/new`) and edit/view list | Category saves and appears in category list | ☐ |
| **TC-31** | Collections (`/admin/collections`) | Create a collection (`/new`) and click Sync Collections | Collection saves with handle and Zoho collections sync | ☐ |
| **TC-32** | Banners (`/admin/banners`) | Add a banner (`active: true`, `sequence: 1`), edit, and delete | Active banner displays on `/{storeSlug}` storefront carousel | ☐ |
| **TC-33** | Orders (`/admin/orders`) | Open Orders list and click an order (`/[id]`) | Order items, customer info, and totals display accurately | ☐ |
| **TC-34** | Zoho Sync (`/admin/zoho`) | Check Zoho status, select organization, trigger Category/Product/Order sync | Sync completes with success count toast or clear auth prompt if disconnected | ☐ |
| **TC-35** | Theme Studio (`/admin/theme/*`) | Change color palette (e.g. Obsidian Dark), layout, header/footer style, open `/admin/theme/preview`, then Reset | Live preview reflects changes; Reset restores `monochrome-neutral` | ☐ |
| **TC-36** | Profile & Users (`/admin/profile`, `/admin/users`) | Open Seller Settings and Users list | Store details, public storefront link, and user list load cleanly | ☐ |

---

### Module H: Security, Session Expiry & Negative Checks

| TC ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| **TC-37** | Expired Token (`401`) | Clear/corrupt `access_token` or `seller_access_token` in DevTools and trigger an API action | Redirects cleanly to `/login?expired=true` or `/admin/login?expired=true` without infinite loop | ☐ |
| **TC-38** | Open Redirect Guard | Open `/login?redirect=https://evil.com` or `/admin/login?redirect=//evil.com` and log in | Ignores external URL and redirects safely to `/` or `/admin` | ☐ |
| **TC-39** | Customer vs Seller Isolation | Log in as Customer on `/login`, then try opening `/admin` | Customer session does NOT grant access to `/admin` (redirects to `/admin/login`) | ☐ |

---

## 4. Bug Reporting Template (For QA Tester)

When logging a defect, please include:
1. **Test Case ID**: (e.g., `TC-24`)
2. **Route / URL**: (e.g., `http://localhost:3000/admin/register`)
3. **Viewport / Browser**: (e.g., `Chrome Desktop 1440px` or `Mobile 390px`)
4. **Steps to Reproduce**: Exact steps taken
5. **Actual Result vs Expected Result**
6. **Screenshot + Console / Network Tab Error** (especially any `4xx` / `5xx` from `/rest/...`)
