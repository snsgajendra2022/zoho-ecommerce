# 02. Technology Stack

All versions below are verified directly from `package.json`, `tsconfig.json`, and `next.config.mjs`.

## 1. Core Framework & Language

| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | `^15.5.3` | Full-stack React framework (App Router, SSR, Route Handlers, Middleware) |
| **React** | `^18.3.1` | UI component library |
| **React DOM** | `^18.3.1` | Browser DOM rendering |
| **TypeScript** | `^5.9.2` | Static typing (`strict: true`, `@/*` path alias) |
| **Node.js** | Runtime (`--max-old-space-size=8192` in dev) | Dev server & SSR execution |

---

## 2. Styling, UI & Animation

| Package | Version | Purpose |
|---|---|---|
| **Tailwind CSS** | `^3.3.0` | Utility-first styling (`app/globals.css`, `tailwind.config.ts`) |
| **DaisyUI** | `^4.7.2` | Tailwind UI component classes |
| **Flowbite React** | `^0.7.2` | Prebuilt UI primitives |
| **@headlessui/react** | `^1.7.18` | Accessible unstyled modals/menus |
| **Framer Motion** | `^14.13.0` | Landing page & auth UI animations |
| **React Icons** | `^5.0.1` | Icon sets (`fi`, `fa6`, `md`, `fc`, etc.) — optimized via `experimental.optimizePackageImports` |
| **React Slick / Slick Carousel** | `^0.30.2` / `^1.8.1` | Product & banner carousels |
| **React Hot Toast** | `^2.4.1` | Global toast notifications (`Providers.tsx`) |
| **React ApexCharts** | `^1.4.1` | Admin dashboard charts |
| **svgmap** | `^2.10.1` | Geographic visualizations |

---

## 3. State Management, Auth & Validation

| Package | Version | Purpose |
|---|---|---|
| **Zustand** | `^4.5.1` | Client state stores (`app/_zustand/*`) with `sessionStorage` / `localStorage` persistence |
| **NextAuth.js** | `^4.24.11` | Customer authentication (Credentials, Google, GitHub) via `/api/auth/[...nextauth]` |
| **Zod** | `^3.22.4` | Schema validation (`utils/schema.ts`, `utils/validation.ts`) |
| **DOMPurify** | `^3.0.8` | XSS sanitization (`lib/sanitize.ts`, `lib/form-sanitize.ts`) |
| **bcryptjs** | `^2.4.3` | Password hashing utilities |
| **date-fns** | `^4.1.0` | Date formatting & calculations |
| **nanoid** | `^5.0.6` | Unique client-side ID generation |

---

## 4. External Systems & Fonts

- **Fonts**: `Inter` (`--font-inter`) and `Outfit` (`--font-outfit`) loaded via `next/font/google` in `app/layout.tsx`.
- **Authoritative Backend**: Apache OFBiz REST API at `https://192.168.1.42:8443/rest/`.
- **External Commerce Sync**: Zoho Commerce APIs (proxied through the OFBiz backend under `/zoho/*`, `/collections/sync`, `/orders/sync`).

---

## Related Sections
- [03. System Architecture](./03-system-architecture.md)
- [04. Folder Structure](./04-folder-structure.md)
- [12. Setup & Installation](./12-setup-and-installation.md)
