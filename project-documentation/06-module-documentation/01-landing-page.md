# Module 01: Platform Landing Page

## 1. Introduction & Purpose
The **Platform Landing Page** (`/`) serves as the SaaS entry point for Zoho Multi-Commerce. It introduces the multi-tenant e-commerce platform, showcases live store previews, architecture highlights, Zoho Commerce integration, pricing, FAQs, and directs visitors to either register as a seller or explore storefronts.

- **Location**: `app/page.tsx`, `components/LandingPage.tsx`, `components/landing/*`

---

## 2. Important Files & Components

| File | Responsibility |
|---|---|
| `app/page.tsx` | Server entry point exporting SEO `metadata` and rendering `<LandingPage />` |
| `components/LandingPage.tsx` | Orchestrates all landing sections in order |
| `components/landing/LandingHeader.tsx` | Dedicated landing navigation bar (standard `Header` is excluded on `/`) |
| `components/landing/HeroSection.tsx` | Hero headline, CTA buttons, and visual preview |
| `components/landing/StatsSection.tsx` | Platform metrics & highlights |
| `components/landing/FeaturesSection.tsx` | Core platform capabilities |
| `components/landing/StorefrontShowcase.tsx` | Interactive multi-tenant store showcase |
| `components/landing/ZohoSection.tsx` | Zoho Commerce integration overview |
| `components/landing/ArchitectureSection.tsx` | System architecture overview |
| `components/landing/HowItWorksSection.tsx` | Onboarding & store launch steps |
| `components/landing/DashboardSection.tsx` | Admin dashboard preview |
| `components/landing/ComparisonSection.tsx` | Platform comparison |
| `components/landing/PricingSection.tsx` | Plans & pricing tiers |
| `components/landing/TestimonialsSection.tsx` | Merchant testimonials |
| `components/landing/FAQSection.tsx` | Expandable FAQ accordion |
| `components/landing/ContactSection.tsx` | Contact / inquiry section |
| `components/landing/LandingFooter.tsx` | Landing footer |

---

## 3. Step-by-Step Working Flow & QA Verification

1. **Initial Load**: `RootLayout` checks `isExcluded` in `components/Header.tsx` (`pathname === "/"`) so the storefront `Header` does not render on `/`.
2. **Rendering**: `LandingPage.tsx` renders `LandingHeader` followed by animated Framer Motion sections (`components/landing/animations.ts`).
3. **Navigation**: Clicking **Get Started / Seller Sign Up** routes to `/admin/register`; **Sign In** routes to `/admin/login` or `/login`; **Explore Shop** routes to `/shop`.

### Screenshot
![Platform Landing Page](../screenshots/landing-page.png)
*Figure: Platform Landing Page (`/`) rendered at 1440×900.*

### Tester Verification Checklist
- [ ] Verify `/` loads with HTTP 200 and no console errors.
- [ ] Verify `LandingHeader` renders instead of the storefront `Header`.
- [ ] Verify all CTA links (`/admin/register`, `/admin/login`, `/shop`) navigate cleanly.
- [ ] Verify FAQ accordions expand/collapse and responsive layout adapts at 390px mobile width.
