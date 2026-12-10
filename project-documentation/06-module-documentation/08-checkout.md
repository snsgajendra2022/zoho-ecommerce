# Module 08: Checkout (`/checkout` & `/{storeSlug}/checkout`)

## 1. Introduction & Purpose
Orchestrates the end-to-end order placement workflow: customer authentication check, cart summary verification, saved/new shipping address selection, payment method selection, and order submission.

- **Location**: `app/checkout/page.tsx`, `app/[storeSlug]/checkout/page.tsx`, `components/modules/checkout/CheckoutModule.tsx`, `lib/shippingApi.ts`, `lib/storefrontApi.ts`

---

## 2. Step-by-Step Working Flow

1. **Initialization**: Resolves `storeSlug` from route params, `?store=` query, or `StoreContext`.
2. **Checkout Summary**: Calls `getStoreCheckout(storeSlug)` (`GET /storefront/{storeSlug}/checkout`) or `shippingApi.getShippingAddresses(storeSlug)` to load cart items and saved addresses.
3. **Shipping Address Creation**: If user opens the New Address form, validates required fields (`address1`, `city`, `postalCode` for store-scoped; plus `name`, `state` for legacy) and calls `POST /storefront/{storeSlug}/shipping-address` (or `POST /CreateShippingAddress`).
4. **Payment Selection**: Requires user to select one of `PAYMENT_METHODS`: `upi` (UPI), `card` (Credit / Debit Card), or `cod` (Cash on Delivery).
5. **Order Submission**: Calls `placeStoreOrder(storeSlug, { addressId, notes, name, email, customerName })` (`POST /storefront/{storeSlug}/placedorder`).
6. **Completion**: Clears store cart via `clearStoreCart(storeSlug)` and redirects to `/{storeSlug}/order-success/{orderId}` (or `/checkout/success?orderId={orderId}`).

### Tester Verification Checklist
- [ ] Open `/checkout` with an active cart → verify contact fields, shipping addresses, and order summary load.
- [ ] Add a new shipping address → verify validation on blank fields and successful creation/selection.
- [ ] Attempt to place order without selecting a payment method → verify `paymentError` prompt appears.
- [ ] Select payment method and place order → verify redirect to order success page with `orderId` and emptied cart.
