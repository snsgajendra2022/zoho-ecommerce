# Module 13: Admin Products (`/admin/products`)

## 1. Introduction & Purpose
Enables sellers to view, search, create, and edit catalog products (`ZohoItem`) synced with OFBiz and Zoho Commerce.

- **Location**: `app/(dashboard)/admin/products/page.tsx`, `app/(dashboard)/admin/products/new/page.tsx`, `app/(dashboard)/admin/products/[id]/page.tsx`, `components/DashboardProductTable.tsx`, `lib/itemsApi.ts`

---

## 2. APIs & Data Flow
- **List**: `itemsApi.getItems({ viewSize, viewIndex, keyword, organizationId })` → `GET /rest/items`
- **Create**: `itemsApi.createItem(payload)` → `POST /rest/items` (`internalName`, `currencyUomId`, `productId`, `price`, `name`, `description`, `sku`, `productTypeId`)
- **Get One**: `itemsApi.getItemById(productId)` → `GET /rest/items/{productId}`
- **Update**: `itemsApi.updateItem(productId, payload)` → `PUT /rest/items/{productId}`

### Tester Verification Checklist
- [ ] Open `/admin/products` and verify product table pagination and keyword search.
- [ ] Click **Add Product** (`/admin/products/new`), fill all fields, submit, and confirm product appears in `/admin/products`.
- [ ] Open `/admin/products/{id}`, update price/description, save, and verify changes persist.
