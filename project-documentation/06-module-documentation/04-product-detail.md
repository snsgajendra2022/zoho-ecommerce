# Module 04: Product Detail (`/product/[productSlug]`)

## 1. Introduction & Purpose
Displays complete product information—image gallery, pricing, stock availability, quantity selector, **Add to Cart**, **Buy Now**, wishlist toggle, and specification tabs—both globally (`/product/[productSlug]`) and within a tenant storefront (`/{storeSlug}/product/[productSlug]`).

- **Location**: `app/product/[productSlug]/page.tsx`, `app/[storeSlug]/product/[productSlug]/page.tsx`

---

## 2. Involved Components

| Component | Role |
|---|---|
| `components/SingleProductGallery.tsx` | Main product image and thumbnail switcher |
| `components/SingleProductDynamicFields.tsx` | Quantity state, `AddToCartSingleProductBtn`, `BuyNowSingleProductBtn` |
| `components/AddToCartSingleProductBtn.tsx` | Calls `cartApi.updateCart(...)` and updates `useProductStore` |
| `components/BuyNowSingleProductBtn.tsx` | Saves `pending_buy_now` in `sessionStorage` if unauthenticated and redirects to `/login`, or adds to cart and navigates to checkout |
| `components/StockAvailabillity.tsx` | Displays In Stock / Out of Stock badge |
| `components/ProductTabs.tsx` | Description & technical specification tabs |

---

## 3. APIs Called
- `GET /storefront/{storeSlug}/products/{productSlug}` (store-scoped, `getStoreProduct()`)
- `GET /items/{productId}` (global fallback, `itemsApi.getItemById()`)
- `POST /storefront/{storeSlug}/cart` or `POST /cart` (on Add to Cart / Buy Now)

### Tester Verification Checklist
- [ ] Open a product detail page from `/shop` or `/{storeSlug}` and verify title, price, image, and stock badge.
- [ ] Change quantity and click **Add to Cart** → verify cart badge increments.
- [ ] Click **Buy Now** while logged out → verify redirect to `/login`, then log in and verify automatic redirect to checkout with the item added.
