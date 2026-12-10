# Module 07: Customer Authentication & Password Reset

## 1. Introduction & Purpose
Handles shopper sign-in (`/login`), registration (`/register`), and two-step password recovery (`/forgot-password`), supporting OFBiz credentials as well as Google and GitHub OAuth via NextAuth.

- **Location**: `app/login/page.tsx`, `app/register/page.tsx`, `app/forgot-password/page.tsx`, `lib/auth.ts`, `lib/authManager.ts`

---

## 2. Step-by-Step Working Flow

### 2.1 Customer Login (`/login`)
1. Captures `identifier` (email or username) and `password`.
2. Calls `POST /rest/auth/login` via `apiClient.post("/auth/login", payload)`.
3. On success with `access_token`, stores customer keys via `setCustomerSession()` (`access_token`, `userLoginId`, `customer_role`, `customer_email`, `customer_user`).
4. Calls `signIn("credentials", { redirect: false })` to issue the 15-minute NextAuth session cookie.
5. Checks `sessionStorage.getItem("pending_buy_now")`: if present, adds the pending item to cart and redirects straight to checkout; otherwise redirects to `callbackUrl` or `login_redirect` (validated by `getSafeRedirectPath()` to prevent open redirects or `/admin` targets).

### 2.2 Customer Registration (`/register`)
1. Validates `firstName`, `lastName`, `username`, `userLoginId`, email format, and 5 password rules (≥8 chars, uppercase, lowercase, number, special character) + confirm password match.
2. Submits `POST /rest/auth/signup`.

### 2.3 Forgot Password (`/forgot-password`)
1. **Step 1**: Calls `POST /rest/password/forgot` with `{ userLoginId, email }` to generate a reset token (30-minute validity).
2. **Step 2**: Calls `POST /rest/password/reset` with `{ token, newPassword, newPasswordVerify }`.

### Screenshots
![Customer Login](../screenshots/customer-login.png)
*Figure: Customer Sign-In page (`/login`) with two-panel layout and OAuth options.*

![Customer Registration](../screenshots/customer-register.png)
*Figure: Customer Registration page (`/register`) with real-time password strength checklist.*

![Forgot Password](../screenshots/forgot-password.png)
*Figure: Two-step Password Reset page (`/forgot-password`).*

### Tester Verification Checklist
- [ ] Submit empty or invalid email on `/login` → verify validation error toast.
- [ ] Log in with valid customer credentials → verify redirect and `HeaderUserMenu` showing user state.
- [ ] Register a new customer on `/register` → verify all 5 password rules enforce before submission.
- [ ] Test `/forgot-password` Step 1 and Step 2 flow.
