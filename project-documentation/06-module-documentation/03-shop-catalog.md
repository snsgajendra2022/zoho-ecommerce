# Module 03: Global Shop & Catalog (`/shop`)

## 1. Introduction & Purpose
The **Shop & Catalog** module provides a unified product browsing interface across categories with filtering (in-stock, out-of-stock, max price, minimum rating), sorting, and pagination.

- **Location**: `app/shop/[[...slug]]/page.tsx`, `components/Products.tsx`, `components/Filters.tsx`, `components/SortBy.tsx`, `components/Pagination.tsx`

---

## 2. Important Files & Responsibilities

| File | Responsibility |
|---|---|
| `app/shop/[[...slug]]/page.tsx` | Catch-all optional route for `/shop` and `/shop/{categorySlug}` |
| `components/Products.tsx` | Fetches and renders filtered/sorted product cards (`ProductItem.tsx`) |
| `components/Filters.tsx` | Stock availability checkboxes, price slider, and rating filter |
| `components/SortBy.tsx` | Sort dropdown synced with `useSortStore` (`app/_zustand/sortStore.ts`) |
| `components/Pagination.tsx` | Page controls synced with `usePaginationStore` (`app/_zustand/paginationStore.ts`) |

---

## 3. APIs & State Used

- **APIs**: `GET /rest/items` / `GET /rest/products/by-category` / `GET /rest/categories`
- **Zustand Stores**: `useSortStore` (`sortBy`: `"defaultSort"`), `usePaginationStore` (`page`: `1`)
- **URL Query Sync**: `/shop?outOfStock=true&inStock=true&rating=0&price=3000&sort=defaultSort&page=1`

### Screenshot
![Shop Catalog](../screenshots/shop-catalog.png)
*Figure: Global Shop Catalog (`/shop`) with sidebar filters, sort selector, and product grid.*

### Tester Verification Checklist
- [ ] Open `/shop` and verify products or clean empty state render.
- [ ] Toggle **In Stock** / **Out of Stock**, adjust price range, and change **Sort By**; confirm product list updates.
- [ ] Navigate to `/shop/{categorySlug}` and verify category breadcrumb and filtered results.
