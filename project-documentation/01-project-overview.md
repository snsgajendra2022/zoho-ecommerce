# 01. Project Overview

## 1. Introduction
**Zoho Multi-Commerce** (`electronic-ecommerce-shop-with-dashboard`) is a multi-tenant e-commerce storefront and seller administration web application built with **Next.js 15 (App Router)**, **React 18**, **TypeScript**, and **Tailwind CSS**. It acts as the dedicated frontend presentation and orchestration layer over an **Apache OFBiz REST backend** (`https://192.168.1.42:8443/rest/`) integrated with **Zoho Commerce**.

The platform supports two distinct experiences within a single deployment:
1. **Multi-Tenant Customer Storefront**: A SaaS landing page (`/`), global catalog (`/shop`), and isolated seller storefronts (`/{storeSlug}/...`) featuring store-scoped navigation, banners, categories, collections, product details, cart, wishlist, and checkout.
2. **Seller / Merchant Admin Portal (`/admin/*`)**: An authenticated management dashboard where sellers manage products, bulk CSV imports, categories, collections, promotional banners, orders, storefront themes, and Zoho Commerce synchronization.

---

## 2. Business Purpose & Stakeholders

| Stakeholder | Role | Primary Routes |
|---|---|---|
| **Platform Visitor** | Explores platform capabilities and discovers active seller stores | `/`, `/{storeSlug}`, `/shop`, `/search` |
| **Customer (Shopper)** | Registers/logs in, browses products, manages wishlist/cart, places orders, tracks shipments | `/login`, `/register`, `/cart`, `/checkout`, `/orders`, `/profile` |
| **Seller / Merchant** | Registers a store, connects Zoho Commerce, manages catalog & orders, customizes store theme | `/admin/register`, `/admin/login`, `/admin/*` |
| **QA Tester** | Verifies end-to-end storefront, auth, checkout, and admin workflows | All public, customer, and admin routes |

---

## 3. Key Architectural Highlights

- **Zero Local Database / Backend**: All business data (products, categories, orders, users, sellers, Zoho sync) lives in the external Apache OFBiz REST backend (`https://192.168.1.42:8443/rest/`).
- **Same-Origin Browser Proxy**: Browser requests are sent to `/rest/*`, handled by `app/rest/[...path]/route.ts`, which forwards traffic over HTTPS to the OFBiz backend (handling self-signed TLS certificates, compression, and CORS).
- **Dual Authentication Architecture**:
  - **Customers**: `localStorage` JWT (`access_token`) + `NextAuth.js` session (`/api/auth/[...nextauth]`), supporting Credentials, Google, and GitHub OAuth.
  - **Sellers**: Dedicated `localStorage` JWT (`seller_access_token`, `seller_slug`, `seller_storeName`) managed by `lib/authManager.ts` and guarded by `app/(dashboard)/admin/layout.tsx`.
- **Multi-Tenant Store Routing**: Dynamic `[storeSlug]` routing (`app/[storeSlug]/...`) isolates store branding, cart items, shipping addresses, and order placement per merchant, while `RESERVED_SLUGS` in `lib/storeUrl.ts` prevents collisions with platform routes.

---

## 4. Platform Landing Page

![Platform Landing Page](./screenshots/landing-page.png)
*Figure 1.1: The platform landing page (`/`) showcasing the SaaS value proposition, architecture overview, and store onboarding entry points.*

---

## Related Sections
- [02. Technology Stack](./02-technology-stack.md)
- [03. System Architecture](./03-system-architecture.md)
- [05. Authentication Workflow](./05-authentication-workflow.md)
- [09. User Journeys](./09-user-journeys.md)
