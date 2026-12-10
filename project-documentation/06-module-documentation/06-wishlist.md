# Module 06: Wishlist (`/wishlist`)

## 1. Introduction & Purpose
Allows customers to save favorite products for later and quickly view or remove saved items.

- **Location**: `app/wishlist/page.tsx`, `components/modules/wishlist/index.tsx`, `components/WishItem.tsx`, `app/_zustand/wishlistStore.ts`

---

## 2. How It Works
- `useWishlistStore` maintains `wishlist: ProductInWishlist[]` and `wishQuantity`.
- `components/Header.tsx` (`HeartElement.tsx`) displays the live wishlist counter badge and syncs wishlist data when a customer session is active.
- `WishlistModule` renders saved items via `WishItem.tsx` with direct navigation to the product detail page and a remove action (`removeFromWishlist`).

### Screenshot
![Wishlist Page](../screenshots/wishlist-page.png)
*Figure: Wishlist page (`/wishlist`) displaying saved products or empty state.*

### Tester Verification Checklist
- [ ] Click the heart icon on any product card → verify `HeartElement` count updates.
- [ ] Open `/wishlist` → verify saved product appears and can be removed.
