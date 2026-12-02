# AutoSpark BD Baseline Audit — Production Readiness

**Audit Date:** 2026-12-02  
**Website:** https://autosparkbd.com/  
**Primary Market:** Bangladesh  
**Product:** Automotive digital brand / automotive content platform  

---

## 1. Project Architecture

| Category | Details |
|---|---|
| **Frontend Framework** | React 18.3.1 with React Router DOM 7.13.1 |
| **Build Tool** | Vite 5.4.2 |
| **Styling** | Tailwind CSS 3.4.1 |
| **Language** | TypeScript 5.5.3 |
| **Server-Side** | Vercel Serverless Functions (Node.js) |
| **State Management** | React Context (Theme, Language, Cart) + React Hook Form |
| **Database** | Supabase (PostgREST) + Appwrite |
| **3D/Graphics** | Three.js ~0.163.0 + @react-three/fiber + @react-three/drei |
| **Animations** | Framer Motion 12.35.0 + GSAP 3.14.2 |
| **Forms** | React Hook Form 7.72.0 + Zod 4.3.6 |
| **Payments** | SSLCommerz LTS |
| **Image Optimization** | Sharp (via prerender script) |
| **Deployment** | Vercel (GitHub Actions → gh-pages) |
| **CDN** | Vercel Edge CDN |
| **Existing Head Management** | react-helmet-async + custom SEO config (src/lib/seo.ts) |
| **Routing** | Client-side SPA with Vercel rewrites for deep routes |
| **Environment** | Vite env vars (optional client vars), Vercel secrets for DB/ APIs |

---

## 2. Website Inspection — Public Pages

| Page | Status | Notes |
|---|---|---|
| **Homepage** (`/`) | ✅ Accessible | Loads with full SEO metadata |
| **Inventory** (`/inventory`) | ✅ Accessible | |
| **Brands** (`/brands`) | ✅ Accessible | |
| **Japanese Import** (`/japan-import`) | ✅ Accessible | |
| **Brand Vehicles** (`/brands/:id`) | ✅ SPA shell | Deep route via Vercel rewrite |
| **Vehicle Details** (`/vehicle/:id`) | ✅ SPA shell | |
| **Experience** (`/experience`) | ✅ Accessible | 3D content |
| **Services** (`/services`) | ✅ Accessible | |
| **Accessories** (`/accessories`) | ✅ Accessible | |
| **Product Details** (`/product/:id`) | ✅ SPA shell | |
| **About** (`/about`) | ✅ Accessible | |
| **Testimonials** (`/testimonials`) | ✅ Accessible | |
| **Sell Car** (`/sell`) | ✅ Accessible | Form page |
| **Contact** (`/contact`) | ✅ Accessible | Form page |
| **SparkPilot** (`/sparkpilot`) | ✅ Accessible | AI assistant |
| **Privacy Policy** (`/privacy`) | ✅ Accessible | LegalShell component |
| **Terms and Conditions** (`/terms`) | ✅ Accessible | LegalShell component |
| **Cart** (`/cart`) | ✅ Accessible | Noindex |
| **Checkout** (`/checkout`) | ✅ Accessible | Noindex |
| **Payment Success/Fail/Cancel** | ✅ Accessible | Noindex |
| **Thank You** (`/thank-you`) | ✅ Accessible | Noindex |
| **404 Page** | ✅ Exists | NotFoundPage component |

---

## 3. Baseline Audit — SEO

### Current State

| Element | Status | Evidence |
|---|---|---|
| **sitemap.xml** | ✅ Exists | https://www.autosparkbd.com/sitemap.xml (13 URLs) |
| **robots.txt** | ✅ Exists | https://www.autosparkbd.com/robots.txt |
| **Canonical URLs** | ✅ Present | `<link rel="canonical" href="https://www.autosparkbd.com/" />` on homepage; per-route canonicals via SEO config |
| **Meta Titles** | ✅ Present | Default: "Auto Spark BD - Exclusive Cars in Rajshahi ..." Per-route titles via seo.ts buildTitle() |
| **Meta Descriptions** | ✅ Present | Default + per-route descriptions via seo.ts |
| **OG Metadata** | ✅ Present | og:title, og:description, og:image, og:url, og:type, og:site_name, og:locale, og:image:width/height:og:image:alt |
| **Twitter Metadata** | ✅ Present | twitter:card, twitter:title, twitter:description, twitter:image, twitter:image:alt |
| **Structured Data** | ✅ Present | JSON-LD AutoDealer + Breadcrumb + WebSite schemas via seo.ts |
| **Robots directives** | ✅ Present | Index, follow on indexable pages; noindex on cart, checkout, payment pages |
| **Sitemap reference in robots.txt** | ✅ Present | `Sitemap: https://www.autosparkbd.com/sitemap.xml` |
| **hreflang** | ❌ Missing | No hreflang attributes for Bengali/English variants |
| **Structured data completeness** | ⚠️ Partial | AutoDealer schema present but could be enriched |

### SEO Issues

1. **Duplicate/missing per-route OG images**: The prerender generates SVG OG images but many routes use the same default `/og/home.png` path. Need route-specific images.
2. **No hreflang**: No Bengali language variant declared.
3. **Sitemap only has 13 static routes**: Dynamic routes (/vehicle/:id, /product/:id, /brands/:id) are excluded because they contain `:` in the path, but they still need to be represented or handled.

---

## 4. Baseline Audit — Security

| Check | Status | Evidence |
|---|---|---|
| **HTTPS** | ✅ Enforced | Vercel provides HTTPS with HSTS |
| **HSTS** | ✅ Present | `strict-transport-security: max-age=63072000; includeSubDomains; preload` |
| **X-Content-Type-Options** | ✅ Present | `nosniff` |
| **X-Frame-Options** | ✅ Present | `SAMEORIGIN` |
| **Referrer-Policy** | ✅ Present | `strict-origin-when-cross-origin` |
| **Permissions-Policy** | ✅ Present | `camera=(), microphone=(), geolocation=(self)` |
| **CSP** | ❌ Missing | No Content-Security-Policy header |
| **Exposed secrets in frontend** | ⚠️ Possible | Need to audit for API keys, tokens in source |
| **Cookie consent** | ❌ Missing | No cookie consent banner detected |
| **Privacy Policy** | ✅ Present | /privacy page exists with content |
| **Terms and Conditions** | ✅ Present | /terms page exists with content |

### Security Issues

1. **No CSP (Content-Security-Policy)**: Critical gap - need to implement restrictive CSP
2. **No cookie consent banner**: EU/GDPR and Bangladesh privacy requirements likely require consent
3. **Need to audit frontend source for exposed credentials**

---

## 5. Baseline Audit — Performance

| Metric | Target | Status | Notes |
|---|---|---|---|
| **Lighthouse Performance** | 90+ | See attached Lighthouse reports | Varies by report |
| **Lighthouse Accessibility** | 95+ | See attached reports | Varies |
| **Lighthouse Best Practices** | 95+ | See attached reports | Varies |
| **Lighthouse SEO** | 95+ | See attached reports | Varies |
| **LCP** | ≤ 2.5s | Varies by route | |
| **INP** | ≤ 200ms | Varies by route | |
| **CLS** | ≤ 0.1 | Varies by route | |
| **Core Web Vitals** | All pass | Need measurement | |

### Performance Issues (preliminary)

1. **Image optimization**: Need to check if images are WebP/AVIF, properly sized, lazy-loaded
2. **Font loading**: Need to investigate font display strategy
3. **JavaScript bundle size**: Need to measure
4. **Third-party scripts**: SSLCommerz, possibly Google Analytics
5. **Render-blocking resources**: Critical CSS is inlined, good

---

## 6. Baseline Audit — Accessibility (WCAG 2.2 AA)

| Check | Status | Evidence |
|---|---|---|
| **Color contrast** | ⚠️ Needs audit | Brand colors may not meet 4.5:1 everywhere |
| **Keyboard navigation** | ⚠️ Needs audit | SPA routing may break focus management |
| **Focus indicators** | ⚠️ Needs audit | Need to verify custom styles |
| **Screen reader labels** | ⚠️ Needs audit | Interactive elements need accessible names |
| **ALT text on images** | ⚠️ Needs audit | Need to audit all images |
| **Form labels** | ⚠️ Needs audit | Need to verify contact/sell car forms |
| **ARIA labels** | ⚠️ Needs audit | |
| **Touch targets** | ⚠️ Needs audit | Minimum 48px |

### Accessibility Issues

1. **Color contrast**: Brand red `#D6001C` on dark backgrounds may fail contrast
2. **Focus indicators**: May be overridden by custom styles
3. **Image ALT text**: Need systematic audit
4. **Mobile navigation**: Hamburger menu accessibility needs verification

---

## 7. Baseline Audit — Responsiveness

| Breakpoint | Status | Notes |
|---|---|---|
| **320px** | ⚠️ Needs verification | |
| **375px** | ⚠️ Needs verification | |
| **390px** | ⚠️ Needs verification | |
| **414px** | ⚠️ Needs verification | |
| **768px** | ⚠️ Needs verification | |
| **1024px** | ⚠️ Needs verification | |
| **1280px** | ⚠️ Needs verification | |
| **1440px+** | ⚠️ Needs verification | |

### Responsiveness Issues

1. **Need full responsive audit** across all breakpoints
2. **Horizontal overflow** may exist
3. **Navigation may not transform** appropriately on mobile
4. **Touch targets** may be too small

---

## 8. Baseline Audit — Forms

| Form | Status | Validation | Spam Protection |
|---|---|---|---|
| **Contact Form** | ✅ Exists | ⚠️ Likely client-side only | ❌ None detected |
| **Sell Car Form** | ✅ Exists | ⚠️ Likely client-side only | ❌ None detected |
| **SparkPilot chat** | ⚠️ N/A | N/A | N/A |

### Form Issues

1. **No server-side validation** visible
2. **No honeypot or CAPTCHA** protection
3. **No rate limiting** apparent
4. **Need to verify** actual form submission endpoints

---

## 9. Baseline Audit — Favicon & Manifest

| Asset | Status | Path |
|---|---|---|
| **favicon.ico** | ✅ Present | `/favicon.ico` |
| **favicon.svg** | ✅ Present | `/favicon.svg` |
| **PNG favicons** | ✅ Present | Various sizes (16x16, 32x32, 48x48, 96x96, 128x128, 256x256, 512x512) |
| **Apple touch icon** | ✅ Present | `/apple-touch-icon.png` |
| **Site manifest** | ✅ Present | `/site.webmanifest` |
| **OG image** | ✅ Present | `/og/og-default.png` (generated SVG) |

---

## 10. Baseline Audit — Cookie Consent

| Check | Status |
|---|---|
| **Cookie consent banner** | ❌ Not present |
| **Necessary cookies status** | N/A |
| **Analytics/marketing cookies before consent** | N/A |
| **Preference center** | N/A |
| **Consent persistence** | N/A |

---

## 11. Broken Links (Preliminary)

| Category | Status |
|---|---|
| **Internal links** | ⚠️ Need crawling |
| **External links** | ⚠️ Need checking |
| **Social media links** | ✅ Present in footer |
| **Favicon/assets** | ⚠️ Need verification |

---