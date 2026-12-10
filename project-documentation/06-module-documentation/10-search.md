# Module 10: Global Search (`/search`)

## 1. Introduction & Purpose
Provides keyword-based product search triggered from `components/SearchInput.tsx` in the storefront header.

- **Location**: `app/search/page.tsx`, `components/SearchInput.tsx`, `app/api/search/route.ts`

---

## 2. How It Works
- Submitting a query in `SearchInput.tsx` routes to `/search?search={query}` (or `/{storeSlug}?search={query}` when inside a tenant storefront via `buildSearchUrl()`).
- `app/search/page.tsx` queries the backend for matching products and renders `ProductItem` cards or an honest empty state (`No products found`).

### Screenshot
![Search Results](../screenshots/search-page.png)
*Figure: Search results page (`/search?search=phone`).*

### Tester Verification Checklist
- [ ] Type a keyword in the header search bar and press Enter → verify navigation to `/search?search=...` or `/{storeSlug}?search=...`.
- [ ] Test a non-matching keyword → verify clean empty state without errors.
