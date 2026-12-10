# 12. Setup and Installation

## 1. Prerequisites
- **Node.js**: v18.18+ or v20+ (with `npm`)
- **Backend**: Reachable Apache OFBiz REST instance at `https://192.168.1.42:8443/rest/`

---

## 2. Environment Variables (`.env`)

Create or verify `.env` in the project root. **Never commit secrets or real tokens.**

| Variable | Required | Description |
|---|---|---|
| `REST_API_URL` | **Yes** | Authoritative backend URL: `https://192.168.1.42:8443/rest/` (validated at build/startup in `next.config.mjs`, `lib/config.ts`, `lib/server-config.ts`) |
| `NEXT_PUBLIC_REST_API_URL` | **Yes** | Exposed to client configuration (`https://192.168.1.42:8443/rest/`) |
| `NEXTAUTH_URL` | **Yes** | Base URL of the Next.js app (e.g. `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | **Yes** | Secret used by NextAuth.js to sign session JWTs |
| `OFBIZ_USER` | Optional | Fallback OFBiz service username for proxy token fetch |
| `OFBIZ_PASSWORD` | Optional | Fallback OFBiz service password for proxy token fetch |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth credentials for customer login |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional | GitHub OAuth credentials for customer login |

---

## 3. Local Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Start development server (allocates 8GB Node heap via package.json script)
npm run dev
```

On Windows PowerShell/CMD if starting directly:
```cmd
set NODE_OPTIONS=--max-old-space-size=8192 && node ./node_modules/next/dist/bin/next dev
```

The application will be available at `http://localhost:3000`.

---

## Related Sections
- [02. Technology Stack](./02-technology-stack.md)
- [13. Build and Deployment](./13-build-and-deployment.md)
