# Module 12: Admin Dashboard (`/admin`)

## 1. Introduction & Purpose
The **Admin Dashboard** (`/admin`) is the central command center for authenticated sellers. It aggregates store KPIs, recent orders, catalog counts, Zoho Commerce connection status, and quick-action shortcuts.

- **Location**: `app/(dashboard)/admin/page.tsx`, `components/DashboardSidebar.tsx`, `components/StatsElement.tsx`

---

## 2. How It Works
1. Protected by `app/(dashboard)/admin/layout.tsx` (`isSellerAuthenticated()`).
2. On mount, `fetchAllDashboardData()` executes parallel `Promise.allSettled` calls to:
   - `GET /rest/users`
   - `GET /rest/orders`
   - `itemsApi.getItems({ viewSize: "100", viewIndex: "0", keyword: "" })` (`GET /rest/items`)
   - `GET /rest/categories`
   - `GET /rest/zoho/status`
   - `GET /rest/zoho/organizations`
3. Supports time-range filtering (`7d`, `30d`, `90d`, `1y`), user search filtering, manual refresh, and navigation via `DashboardSidebar.tsx`.

> **Verification Note**: Live screenshot capture of `/admin` was blocked because the external OFBiz backend (`192.168.1.42:8443`) returned `ECONNREFUSED` during capture. Documented from `app/(dashboard)/admin/page.tsx` source code.

### Tester Verification Checklist
- [ ] Log in at `/admin/login` and verify `/admin` loads KPIs, recent orders, and Zoho status badge.
- [ ] Switch time-range filter (`7d`, `30d`, `90d`, `1y`) and click Refresh.
- [ ] Verify all `DashboardSidebar` links navigate to their respective modules.
