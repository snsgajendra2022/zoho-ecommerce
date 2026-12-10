# 13. Build and Deployment

## 1. Build & Lint Commands (`package.json`)

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `node --max-old-space-size=8192 ./node_modules/next/dist/bin/next dev` | Development server with 8GB heap |
| `npm run build` | `next build` | Production build (fails fast if `REST_API_URL` is missing in `next.config.mjs`) |
| `npm run start` | `next start` | Start production Next.js server |
| `npm run lint` | `next lint` | Run ESLint (`eslint-config-next`) |

---

## 2. Production Configuration (`next.config.mjs`)

- **Fail-Fast Env Check**: `next.config.mjs` throws immediately at build/boot time if `REST_API_URL` is undefined.
- **Self-Signed TLS Handling**: `process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'` is set in `next.config.mjs` and `rejectUnauthorized: false` in `app/rest/[...path]/route.ts` to allow HTTPS communication with the internal OFBiz server (`192.168.1.42:8443`).
- **Package Import Optimization**: `experimental.optimizePackageImports` tree-shakes `react-icons/*`, `framer-motion`, `date-fns`, `@headlessui/react`, `flowbite-react`, `react-hot-toast`, `dompurify`, `zod`, and `lucide-react`.
- **Security Headers**: Applied globally to `/(.*)`:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `X-XSS-Protection: 1; mode=block`
- **Image Remote Patterns**: Allows `placehold.co`, `192.168.1.42:8443`, `**.zoho.com`, `**.amazonaws.com`, `images.unsplash.com`, `cdn.pixabay.com`.
- **Legacy URL Rewrites**: Maps `/categories*`, `/collections*`, `/orders*`, `/password/*`, `/CreateShippingAddress`, `/getShippingAddress`, and `/zoho/*/sync` to `/api/*` route handlers.

---

## Related Sections
- [03. System Architecture](./03-system-architecture.md)
- [12. Setup and Installation](./12-setup-and-installation.md)
