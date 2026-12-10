# Module 15: Admin Orders & Banners

## 1. Admin Orders (`/admin/orders`)
- **Location**: `app/(dashboard)/admin/orders/page.tsx`, `app/(dashboard)/admin/orders/[id]/page.tsx`, `components/AdminOrders.tsx`
- **APIs**: `GET /rest/orders`, `GET /rest/orders/{id}`, `POST /rest/orders/sync`
- **Function**: Displays customer orders, order line items, totals, and status details for fulfillment.

## 2. Admin Banners (`/admin/banners`)
- **Location**: `app/(dashboard)/admin/banners/page.tsx`, `lib/bannerApi.ts`, `components/StoreBannerCarousel.tsx`
- **APIs**:
  - `GET /rest/storefront/{storeSlug}/banners` (public storefront carousel)
  - `POST /rest/admin/stores/{storeSlug}/banners` (`createStoreBanner`)
  - `PUT /rest/admin/stores/{storeSlug}/banners/{bannerId}` (`updateStoreBanner`)
  - `DELETE /rest/admin/stores/{storeSlug}/banners/{bannerId}` (`deleteStoreBanner`)
- **Resolution**: `resolveCurrentSellerSlug()` dynamically resolves the seller's `storeSlug` from `localStorage` or `/rest/sellers`.

### Tester Verification Checklist
- [ ] Open `/admin/orders` and click into an order detail page (`/admin/orders/{id}`).
- [ ] Create a banner in `/admin/banners` with `sequence: 1` and `active: true`, then verify it renders on `/{storeSlug}`.
- [ ] Edit and delete the test banner and confirm `/{storeSlug}` reflects the change.
