# Module 05: Shopping Cart (`/cart` & `/{storeSlug}/cart`)

## 1. Introduction & Purpose
Manages the customer's shopping cart items, quantities, subtotals, and checkout transition. Supports both multi-tenant store-scoped carts (`/{storeSlug}/cart`) and global carts (`/cart`).

- **Location**: `app/cart/page.tsx`, `app/[storeSlug]/cart/page.tsx`, `components/modules/cart/index.tsx`, `lib/cartApi.ts`

---

## 2. Step-by-Step Working Flow

1. **Auth Check**: `CartModule` checks `useSession().status === "authenticated"` or `localStorage.getItem("access_token")`. If unauthenticated, renders a sign-in prompt (`cartState = "unauthorized"`).
2. **Server Sync**: Calls `cartApi.fetchCart(activeStoreSlug)`:
   - Store-scoped: `GET /storefront/{storeSlug}/cart`
   - Global fallback: `GET /cart`
3. **Zustand Sync**: Maps backend items (`productId`, `name`, `price`, `quantity`, `image`, `storeSlug`) into `useProductStore.setCartItems(mapped, activeStoreSlug)`.
4. **Quantity & Removal**: `QuantityInputCart.tsx` calls `cartApi.updateCart({ productId, quantity, storeSlug })` (`POST /storefront/{storeSlug}/cart`). Sending `quantity: 0` removes the item.
5. **Checkout Transition**: **Proceed to Checkout** navigates to `buildCheckoutUrl(activeStoreSlug)` (`/{storeSlug}/checkout` or `/checkout`).

### Screenshot
![Shopping Cart](../screenshots/cart-page.png)
*Figure: Cart page (`/cart`) showing authentication/empty/loaded state handling.*

### Tester Verification Checklist
- [ ] Visit `/cart` while logged out → verify clean sign-in prompt renders (no crash).
- [ ] Log in as customer, add items, visit `/cart` → verify items, prices, and totals match backend.
- [ ] Increment/decrement quantity and remove an item → verify subtotal updates and persists after page refresh.
