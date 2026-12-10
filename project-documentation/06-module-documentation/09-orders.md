# Module 09: Orders & Order Confirmation

## 1. Introduction & Purpose
Covers both post-checkout **Order Confirmation** (`/checkout/success` and `/{storeSlug}/order-success/[orderId]`) and customer **Order History** (`/orders`).

- **Location**: `app/orders/page.tsx`, `app/checkout/success/page.tsx`, `app/[storeSlug]/order-success/[orderId]/page.tsx`, `components/modules/order-success/OrderSuccessModule.tsx`

---

## 2. How It Works
- **Order Success (`OrderSuccessModule.tsx`)**:
  - Reads `orderId` and `storeSlug` from props, query params, or `StoreContext`.
  - Calls `getStoreOrderSuccess(storeSlug, orderId)` (`GET /storefront/{storeSlug}/order-success/{orderId}`).
  - Displays confirmation badge, copy-to-clipboard Order ID button, itemized order summary, shipping address, and Continue Shopping link (`/{storeSlug}` or `/shop`).
- **Customer Orders (`/orders`)**:
  - Fetches customer order history via `GET /rest/orders` and renders status, dates, and totals.

### Tester Verification Checklist
- [ ] Complete an order and verify `OrderSuccessModule` renders the matching `orderId` and allows copying it.
- [ ] Visit `/orders` while logged in and confirm the newly placed order appears.
