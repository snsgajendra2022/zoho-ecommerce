# Module 14: Admin Categories & Collections

## 1. Introduction & Purpose
Allows sellers to organize products into **Categories** (`/admin/categories`) and **Collections** (`/admin/collections`), including Zoho Commerce collection synchronization.

- **Location**: `app/(dashboard)/admin/categories/*`, `app/(dashboard)/admin/collections/*`, `lib/collectionApi.ts`

---

## 2. APIs Used
- **Categories**: `GET /rest/categories`, `POST /rest/categories`, `PUT/DELETE /rest/categories/{id}`
- **Collections (`lib/collectionApi.ts`)**:
  - `getCollections()` → `GET /rest/collections`
  - `createCollection({ name, description, handle, collectionName })` → `POST /rest/collections`
  - `syncCollections(organizationId)` → `POST /rest/collections/sync`

### Tester Verification Checklist
- [ ] Create a new category in `/admin/categories/new` and verify it appears in `/admin/categories`.
- [ ] Create a new collection in `/admin/collections/new` and verify handle auto-generation.
- [ ] Trigger **Sync Collections** and verify Zoho-synced collections appear.
