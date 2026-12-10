# Module 17: Admin Bulk Upload (`/admin/bulk-upload`)

## 1. Introduction & Purpose
Allows sellers to upload or batch-delete products using CSV files (`bulk-upload-example.csv`, `product-template.csv`) with validation and upload history tracking.

- **Location**: `app/(dashboard)/admin/bulk-upload/page.tsx`, `components/BulkUploadHistory.tsx`

---

## 2. How It Works
- Accepts CSV file uploads, validates required columns/rows, submits batch product payloads to the backend, and records batch results in `BulkUploadHistory.tsx`.
- Reference templates and guides exist in the project root (`BULK-UPLOAD-GUIDE.md`, `DELETE-BULK-UPLOAD-GUIDE.md`, `product-template.csv`).

### Tester Verification Checklist
- [ ] Download/use `product-template-ready.csv` or `bulk-upload-example.csv` and upload via `/admin/bulk-upload`.
- [ ] Verify validation catches malformed rows and valid rows appear in `/admin/products` + `BulkUploadHistory`.
