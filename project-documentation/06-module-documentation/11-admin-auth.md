# Module 11: Seller / Admin Authentication (`/admin/login` & `/admin/register`)

## 1. Introduction & Purpose
Provides dedicated merchant onboarding (`/admin/register`) and sign-in (`/admin/login`), strictly isolated from customer authentication and protected by `app/(dashboard)/admin/layout.tsx`.

- **Location**: `app/(dashboard)/admin/login/page.tsx`, `app/(dashboard)/admin/register/page.tsx`, `app/(dashboard)/admin/layout.tsx`, `lib/authManager.ts`

---

## 2. Step-by-Step Working Flow

### 2.1 Seller Registration (`/admin/register`)
1. Collects `storeName`, `firstName`, `lastName`, `username`, `userLoginId`, `email`, `password`, and `confirmPassword`.
2. Validates all required fields, email format, and 4 password rules (≥8 chars, uppercase, lowercase, number).
3. Calls `POST /rest/auth/signup` (falls back to `POST /rest/auth/seller/signup` on 404).
4. **No Auto-Login**: Does NOT call `setSellerSession()` and does NOT store any token. Displays `"Registration successful. Please log in with your credentials."` and redirects to `/admin/login`.

### 2.2 Seller Login (`/admin/login`)
1. Accepts email or username (`identifier`) and `password`. If non-email, optionally resolves `email`/`userLoginId` from `GET /rest/sellers`.
2. Calls `POST /rest/auth/seller/login` (falls back to `POST /rest/auth/login` on 404).
3. Validates both `access_token` and `slug` are present in the response.
4. Calls `setSellerSession(...)` to persist `seller_access_token`, `seller_slug`, `seller_storeName`, `seller_userLoginId`, `seller_role`, etc. in `localStorage`.
5. Redirects to `redirect` query param (if `/admin/*`) or `/admin`.

### Screenshots
![Seller Registration](../screenshots/seller-register.png)
*Figure: Seller Registration page (`/admin/register`).*

![Seller Login](../screenshots/seller-login.png)
*Figure: Seller Login page (`/admin/login`).*

### Tester Verification Checklist
- [ ] Register a new seller on `/admin/register` → confirm toast `"Registration successful. Please log in with your credentials."`, redirect to `/admin/login`, and `localStorage.seller_access_token` remains empty.
- [ ] Log in on `/admin/login` with valid seller credentials → confirm redirect to `/admin` and `seller_access_token` + `seller_slug` saved.
- [ ] Visit `/admin` without logging in → confirm redirect to `/admin/login?redirect=%2Fadmin`.
