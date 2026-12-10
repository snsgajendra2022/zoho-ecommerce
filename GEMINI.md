# Project Rules & API Specifications

## 1. Authoritative API Base URL
All API requests in this project MUST be called with this URL:
`https://192.168.1.42:8443/rest/`

- **NEVER** use `http://localhost:3000/api/` or local mock endpoints.
- Any new or given API endpoint must be called directly with `https://192.168.1.42:8443/rest/`.
- In the client browser, requests are routed through `/rest/...` (which proxies to `https://192.168.1.42:8443/rest/` with self-signed certificate and CORS handling).
- On the server side (SSR, Route Handlers, Node scripts), requests call `https://192.168.1.42:8443/rest/` directly.

## 2. API Data is the Source of Truth
- **NO dummy data, mock data, or fake responses.**
- **NO hardcoded business data** (e.g. fake ratings, reviews counts, inventory quantities, discounts, tax estimates, or shipping fees).
- When the API returns empty results or no data, render a clean, honest empty state (e.g., `[]`, `No products found`, `No reviews yet`).
