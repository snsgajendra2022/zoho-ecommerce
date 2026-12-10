# Module 16: Admin Zoho Commerce Integration (`/admin/zoho`)

## 1. Introduction & Purpose
Connects the seller's OFBiz store with **Zoho Commerce** and orchestrates two-way synchronization of organizations, categories, products, collections, and orders.

- **Location**: `app/(dashboard)/admin/zoho/page.tsx`, `lib/zohoApi.ts`, `app/api/zoho/*`

---

## 2. APIs & Functions (`lib/zohoApi.ts`)
- `GET /rest/zoho/status` — Checks whether Zoho OAuth connection is active (`401` safely returns `{ connected: false }`).
- `GET /rest/zoho/organizations` — Lists available Zoho organizations; caches `zoho_organization_id` in `localStorage`.
- `syncZohoCategories(orgId)` → `POST /rest/zoho/categories/sync`
- `syncZohoProducts(orgId)` → `POST /rest/zoho/products/sync`
- `syncZohoCollections(orgId)` → `POST /rest/collections/sync`
- `syncZohoOrders(orgId)` → `POST /rest/orders/sync`

### Tester Verification Checklist
- [ ] Open `/admin/zoho` and verify connection status + organization selector load.
- [ ] Trigger Category, Product, Collection, and Order syncs and verify success/error toast feedback.
