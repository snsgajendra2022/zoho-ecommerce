# 05. Authentication Workflow

The platform implements a **dual, strictly isolated authentication architecture** separating **Customers** (shoppers) from **Sellers** (store owners/admins). This ensures a customer session never grants access to `/admin/*`, and seller sessions are stored under dedicated `seller_*` keys.

---

## 1. Authentication Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Browser)
    participant P as Auth Page (/login or /admin/login)
    participant API as apiClient (/rest/...)
    participant NA as NextAuth (/api/auth)
    participant AM as authManager (localStorage)
    participant OFB as OFBiz Backend (8443/rest)

    rect rgb(235, 245, 255)
        Note over U,OFB: Flow A: Customer Authentication
        U->>P: Submit email/username + password on /login
        P->>API: POST /rest/auth/login
        API->>OFB: POST /auth/login
        OFB-->>API: 200 OK { access_token, userLoginId, user }
        API-->>P: Return JWT & user metadata
        P->>AM: setCustomerSession() -> localStorage (access_token, userLoginId, customer_user)
        P->>NA: signIn("credentials", { redirect: false })
        NA->>OFB: Verify credentials & issue NextAuth JWT cookie (15m maxAge)
        P-->>U: Redirect to callbackUrl or pending Buy Now checkout
    end

    rect rgb(255, 245, 235)
        Note over U,OFB: Flow B: Seller Registration (No Auto-Login)
        U->>P: Fill registration form on /admin/register
        P->>API: POST /rest/auth/signup (fallback: /auth/seller/signup)
        API->>OFB: POST /auth/signup
        OFB-->>API: 200 OK (account created)
        P-->>U: Toast: "Registration successful. Please log in." -> Redirect to /admin/login
    end

    rect rgb(235, 255, 240)
        Note over U,OFB: Flow C: Seller Login & Admin Access
        U->>P: Submit credentials on /admin/login
        P->>API: POST /rest/auth/seller/login (fallback: /auth/login)
        API->>OFB: POST /auth/seller/login
        OFB-->>API: 200 OK { access_token, slug, storeName, role }
        P->>AM: setSellerSession() -> localStorage (seller_access_token, seller_slug, ...)
        P-->>U: Redirect to /admin (verified by AdminLayout)
    end
```
*(Source: [diagrams/authentication-flow.mmd](./diagrams/authentication-flow.mmd))*

---

## 2. Customer Authentication (`lib/auth.ts` & `lib/authManager.ts`)

### 2.1 Storage Keys
- `localStorage.access_token`: Customer JWT Bearer token.
- `localStorage.userLoginId`: Customer login identifier.
- `localStorage.customer_role`: `"CUSTOMER"`.
- `localStorage.customer_email`: Resolved email address.
- `localStorage.customer_user`: Serialized user profile JSON.
- `next-auth.session-token` (HTTP-only cookie): NextAuth JWT (`maxAge: 15 * 60` seconds = 15 minutes).

### 2.2 Login & OAuth Providers
- **Credentials**: Calls `POST /rest/auth/login` first to obtain the OFBiz JWT (`setCustomerSession()`), then invokes `signIn("credentials", { redirect: false })` so NextAuth session state stays synchronized.
- **OAuth**: Supports **Google** (`GOOGLE_CLIENT_ID`) and **GitHub** (`GITHUB_ID`) in `lib/auth.ts`.
- **Buy Now Resume**: If `sessionStorage.getItem("pending_buy_now")` exists on login, `app/login/page.tsx` automatically adds the item via `cartApi.updateCart(...)` and redirects to checkout.
- **Open Redirect Protection**: `getSafeRedirectPath()` in `lib/api.ts` rejects external URLs (`//`, `://`, `/\`) and `/admin` targets on customer login.

### 2.3 Password Reset (`app/forgot-password/page.tsx`)
1. **Step 1 (Request Token)**: `POST /password/forgot` with `{ userLoginId, email }`.
2. **Step 2 (Reset Password)**: `POST /password/reset` with `{ token, newPassword, newPasswordVerify }`.

---

## 3. Seller Authentication (`app/(dashboard)/admin/*` & `lib/authManager.ts`)

### 3.1 Storage Keys
- `localStorage.seller_access_token`: Seller JWT Bearer token.
- `localStorage.seller_userLoginId`: Seller login ID.
- `localStorage.seller_role`: `"SELLER"` (default).
- `localStorage.seller_slug`: Merchant's unique storefront slug (required for login completion).
- `localStorage.seller_storeName`: Display name of the merchant's store.
- `localStorage.seller_token_type`: `"Bearer"`.
- `localStorage.seller_expires_in`: Token lifetime (default `"1800"`).
- `localStorage.seller_partyId`: OFBiz party ID.
- `localStorage.seller_user`: Serialized seller object.

### 3.2 Seller Registration Policy (No Auto-Login)
In `app/(dashboard)/admin/register/page.tsx`:
- Submits `POST /auth/signup` (falls back to `POST /auth/seller/signup` on 404).
- **Explicitly does NOT call `setSellerSession()`** and does NOT store any returned token.
- Displays toast `"Registration successful. Please log in with your credentials."` and redirects to `/admin/login`.

### 3.3 Admin Route Guard (`app/(dashboard)/admin/layout.tsx`)
- Exempt routes: `/admin/login` and `/admin/register`.
- All other `/admin/*` routes verify `isSellerAuthenticated()` on mount and whenever `seller-auth:change` or `seller-auth:unauthorized` events fire.
- Unauthenticated visitors are redirected to `/admin/login?redirect=<encoded_path>`.

### 3.4 Centralized 401 Handling (`lib/api.ts`)
When any non-auth API call returns `401 Unauthorized` in the browser (and `redirectOn401 !== false`):
- If the request is seller-scoped (`authType === 'seller'`, `/seller/`, `/sellers/`, `/admin/`, or pathname starts with `/admin`), `handleSellerUnauthorized()` clears all `seller_*` keys and redirects to `/admin/login?redirect=...&expired=true`.
- Otherwise, `handleCustomerUnauthorized()` clears customer keys + NextAuth cookies and redirects to `/login?callbackUrl=...&expired=true`.

---

## Related Sections
- [06. Module Documentation — Customer Auth](./06-module-documentation/07-customer-auth.md)
- [06. Module Documentation — Admin Auth](./06-module-documentation/11-admin-auth.md)
- [11. Error Handling](./11-error-handling.md)
