# 11. Error Handling & Validation

## 1. Centralized HTTP & Auth Error Handling (`lib/api.ts`)

| Condition | Handling Mechanism | User Experience |
|---|---|---|
| **Request Timeout (> 15s)** | `AbortController` aborts `fetch` in `apiClient.request()` | Returns synthetic `503 Service unavailable`; module shows inline error/retry |
| **Proxy Upstream Error** | `app/rest/[...path]/route.ts` `catch` block | Returns `502 Bad Gateway` JSON `{ error: message }` |
| **401 Unauthorized (Seller)** | `handleSellerUnauthorized()` (when `isSeller` & `redirectOn401 !== false`) | Clears `seller_*` localStorage keys, dispatches `seller-auth:unauthorized`, redirects to `/admin/login?redirect=...&expired=true` |
| **401 Unauthorized (Customer)** | `handleCustomerUnauthorized()` | Clears customer `localStorage`/`sessionStorage` + NextAuth cookies, redirects to `/login?callbackUrl=...&expired=true` |
| **Redirect Loop Prevention** | Pathname check in `handleSellerUnauthorized` & `handleCustomerUnauthorized` | Never redirects if already on `/login`, `/register`, `/admin/login`, or `/admin/register` |
| **Duplicate 401 Suppression** | `isHandlingSellerUnauthorized` / `isHandlingCustomerUnauthorized` flags (4s cooldown) | Prevents multiple concurrent 401s from firing competing redirects |

---

## 2. Client-Side Validation & Sanitization

1. **Auth Forms (`app/login`, `app/register`, `app/(dashboard)/admin/register`, `app/forgot-password`)**:
   - Email regex validation: `/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i`.
   - Password rules (Seller Register): minimum 8 chars, 1 uppercase, 1 lowercase, 1 number. Customer Register also requires 1 special character.
   - Confirm password match check before API submission.
2. **Shipping Address Validation (`lib/shippingApi.ts` & `lib/storefrontApi.ts`)**:
   - Store-scoped: requires `address1`, `city`, `postalCode`.
   - Legacy global: requires `name`/`toName`, `address1`, `city`, `state`, `postalCode`.
3. **Cart Quantity Validation (`lib/cartApi.ts` & `lib/storefrontApi.ts`)**:
   - Rejects missing `productId` (`400`) and non-integer/negative quantities. `quantity: 0` cleanly deletes the line item.
4. **XSS & Input Sanitization (`lib/sanitize.ts`, `lib/form-sanitize.ts`)**:
   - Uses `DOMPurify` to sanitize user-supplied strings and rich HTML descriptions before rendering.
5. **Global Error Boundaries**:
   - `app/error.tsx`: Catches unhandled React rendering errors.
   - `app/not-found.tsx` & `app/product/not-found.tsx`: Friendly 404 states for missing routes, inactive stores, or missing products.

---

## Related Sections
- [05. Authentication Workflow](./05-authentication-workflow.md)
- [07. API Documentation](./07-api-documentation.md)
