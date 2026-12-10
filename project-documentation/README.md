# Zoho Multi-Commerce — Complete Technical & QA Documentation

Welcome to the official technical architecture, API, module workflow, and QA testing documentation for the **Zoho Multi-Commerce** Next.js frontend application.

---

## Quick Navigation

| Section | Document | Description |
|---|---|---|
| **01** | [Project Overview](./01-project-overview.md) | Business purpose, stakeholders, and architectural highlights |
| **02** | [Technology Stack](./02-technology-stack.md) | Verified frameworks, libraries, versions, and tools |
| **03** | [System Architecture](./03-system-architecture.md) | High-level architecture, proxy layer, middleware, and app flow |
| **04** | [Folder Structure](./04-folder-structure.md) | Complete route map and `lib/` service breakdown |
| **05** | [Authentication Workflow](./05-authentication-workflow.md) | Dual Customer (NextAuth + JWT) & Seller (`seller_*`) auth flows |
| **06** | [Module Documentation](./DOCUMENTATION-INDEX.md#module-documentation) | 20 module guides with step-by-step workflows & QA checklists |
| **07** | [API Documentation](./07-api-documentation.md) | All REST endpoints, payloads, proxy sequence, and responses |
| **08** | [Data Flow](./08-data-flow.md) | Zustand stores, SSR caching, normalization, and multi-tenant isolation |
| **09** | [User Journeys](./09-user-journeys.md) | End-to-end Customer & Seller QA testing checklists |
| **10** | [Business Workflows](./10-business-workflows.md) | Tenant resolution, cart sync, checkout, and Zoho sync workflows |
| **11** | [Error Handling](./11-error-handling.md) | 401 handling, timeouts, validation, and sanitization |
| **12** | [Setup & Installation](./12-setup-and-installation.md) | Local development setup and environment variables |
| **13** | [Build & Deployment](./13-build-and-deployment.md) | Production build scripts, TLS, security headers, and rewrites |
| **Index** | [DOCUMENTATION-INDEX.md](./DOCUMENTATION-INDEX.md) | Master index of all documents, diagrams, and screenshots |

---

## Verification & Backend Status Note
- All architecture, routing, state management, and API contracts were verified directly from the project source code.
- Live screenshots were captured against the running Next.js dev server (`http://localhost:3000`) for all public, catalog, cart, wishlist, search, customer auth, and seller auth pages.
- During screenshot capture, the external Apache OFBiz backend (`https://192.168.1.42:8443/rest/`) returned `connect ECONNREFUSED 192.168.1.42:8443`. Therefore, authenticated `/admin/*` screens, live product detail pages, and post-login checkout/order-success flows could not be captured live and are documented directly from verified source code.
