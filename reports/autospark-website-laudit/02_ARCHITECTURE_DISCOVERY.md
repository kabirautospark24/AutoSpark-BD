# AutoSpark BD — Architecture Discovery

## Overview
This document captures the findings from the codebase reconnaissance phase of the AutoSpark BD website launch readiness audit.

## Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | React 18.3.1 | Created with Vite 5.4.2 |
| **Language** | TypeScript 5.5.3 | Strict mode, path aliases |
| **Routing** | React Router DOM 7.13.1 | BrowserRouter with SPA fallback |
| **Styling** | Tailwind CSS 3.4.1 | Custom design tokens (Liquid Glass + gold) |
| **State Mgmt** | React Context | Theme, Language, Cart contexts |
| **Forms** | React Hook Form 7.72.0 + Zod 4.3.6 | Client + server validation |
| **3D/Graphics** | Three.js ~0.163.0 | @react-three/fiber + @react-three/drei |
| **Animations** | Framer Motion 12.35.0 | GSAP 3.14.2 for complex sequences |
| **Images** | ResponsiveCarImage | AVIF → WebP → JPEG with srcSet |
| **UI Components** | shadcn/ui-inspired | Radix UI underpinning |
| **Build** | Vite 5.4.2 | esbuild minification, gzip + brotli pre-compression |
| **Package Manager** | npm | node_modules, package-lock.json |

## Server-Side Architecture

| Component | Technology | Details |
|---|---|---|
| **Hosting** | Vercel | Edge CDN, automatic HTTPS, HSTS preload |
| **Functions** | Vercel Serverless | Node.js runtime, edge middleware |
| **Redirects/Rewrites** | vercel.json | Rewrites for /vehicle/:id, /product/:id, /brands/:id |
| **Headers** | vercel.json | CSP-lite, Caching, Security headers |
| **Build Command** | `npm run build` | Vite + TSC output to dist/ |
| **Output Directory** | dist/ | Server-side HTML via prerenderer |

## Prerendering Architecture

The site uses a **build-time prerenderer** (`scripts/prerender.mjs`) that:
1. Builds a server React bundle
2. Renders every static route to static HTML files
3. Writes one HTML file per route (its own URL) plus a 404 page
4. Generates sitemap.xml and robots.txt from the route manifest
5. Generates Open Graph share images via Sharp

The client-side React app still creates the interactive SPA via `createRoot`, so:
- Crawlers and no-JS visitors get fully-rendered HTML
- Real users get a fully interactive SPA
- Deep routes (/vehicle/:id, /product/:id) are served via Vercel rewrites to the SPA shell

## Route Manifest (src/lib/seo.ts)

The single source of truth for all route metadata. Key properties:
- `path`: Route path (must match router location)
- `title`: Document title (suffixed with "| Auto Spark BD")
- `description`: Meta description (140-160 chars)
- `h1`: Visible heading on the page
- `image`: Open Graph share image path
- `breadcrumbs`: Breadcrumb trail
- `priority` / `changefreq`: Sitemap metadata
- `noindex`: Whether to exclude from sitemap/indexing

**Total routes**: 71 entries, including:
- 17 static indexable routes (without `:`) in sitemap
- 7 noindex routes (cart, checkout, payment pages)
- 4 dynamic routes (/brands/:id, /vehicle/:id, /product/:id, /color-preview)
- 2 legal routes (/privacy, /terms)

## Key Infrastructure Files

| File | Purpose |
|---|---|
| `src/lib/seo.ts` | Route manifest, site URL, business schema, breadcrumb schema |
| `src/lib/headTags.ts` | `buildHeadTags()` and `headTagsToHtml()` — builds all head metadata |
| `scripts/prerender.mjs` | Build-time prerenderer — generates HTML, sitemap, robots.txt, OG images |
| `vite.config.ts` | Vite config — proxies, compression, code splitting, base `/` |
| `vercel.json` | Vercel deployment config — redirects, rewrites, headers |
| `index.html` | App shell — SEO markers (`<!--seo-default-start-->`, `<!--seo-route-->`) are swapped by prerenderer |
| `src/lib/env.ts` | Environment variable validation — optional VITE_* client vars |
| `src/main.tsx` | Entry point — renders React root, registers Service Worker, adds global listeners |

## Environment Variables

| Variable | Type | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Optional URL | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Optional string | Supabase anon key (read-only) |
| `VITE_APPWRITE_ENDPOINT` | Optional URL | Appwrite endpoint |
| `VITE_APPWRITE_PROJECT_ID` | Optional string | Appwrite project ID |
| `VITE_APPWRITE_DATABASE_ID` | Optional string | Appwrite database ID |
| `VITE_APPWRITE_COLLECTION_ID` | Optional string | Appwrite collection ID |
| `VITE_APPWRITE_FUNCTION_ID` | Optional string | Appwrite function ID (sslcommerz-api) |
| `VITE_PAYMENT_API_URL` | Optional URL | Payment API base URL |
| `VITE_PAYMENT_INIT_URL` | Optional string | Payment init URL |
| `SSLCOMMERZ_STORE_ID` | Server-only | SSLCommerz store identifier |
| `SSLCOMMERZ_STORE_PASSWORD` | Server-only | SSLCommerz store password |
| `SSLCZ_IS_LIVE` | Server-only | Whether using live SSLCommerz environment |
| `GROQ_API_KEY` | Server-only | Groq API key for SparkPilot AI |
| `DATABASE_URL` | Server-only | Neon PostgreSQL connection string |
| `SUPABASE_URL` | Server-only | Supabase URL (service role) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Supabase service role key |

**Note**: All `VITE_*` variables are optional and the app falls back to same-origin endpoints if absent. Server-only credentials are never bundled into the client.

## Security Architecture

| Control | Implementation | Status |
|---|---|---|
| **HTTPS** | Vercel enforced + HSTS | ✅ Pass |
| **CSP** | Vercel header: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)` | ⚠️ Partial (no custom Content-Security-Policy) |
| **Secret Management** | VITE_* vars are optional; server-only vars in .env.example | ✅ Pass |
| **Cookie Security** | `permissions-policy` header; cookie consent banner for EU/Bangladesh compliance | ⚠️ Partial (banner implemented, no prior-consent script blocking) |
| **Input Validation** | Client-side + server-side (Supabase); phone regex; year range; mileage ≥ 0 | ✅ Pass |
| **CORS** | `access-control-allow-origin: *` (Vercel default) | ⚠️ Note |

## Deployment Pipeline

1. Developer pushes to GitHub
2. Vercel detects push and starts build
3. `npm run build` runs: `tsc` → `vite build` → `scripts/prerender.mjs`
4. Prerenderer generates: dist/index.html, route HTML files, sitemap.xml, robots.txt, OG images
5. Vercel deploys `dist/` + SSR middleware + headers from vercel.json
6. Global CDN propagates within ~60 seconds

## Deep Routing

Since this is a SPA served from Vercel, deep routes require rewrites:
- `/vehicle/:id` → `/spa-shell` (SPA renders the correct page based on router)
- `/product/:id` → `/spa-shell`
- `/brands/:id` → `/spa-shell`

The `vercel.json` config handles these rewrites and permanent redirects (e.g., `/shop` → `/accessories`, `/toyota` → `/brands/toyota`).

## Accessibility Architecture

- **Color scheme**: Dark backgrounds (#0a0a0a) with off-white text (fixes applied: text-gray-100 where contrast failed)
- **Focus management**: Tailwind focus rings (`focus:ring-2 focus:ring-ring`), visible focus order
- **Screen reader**: Descriptive ALT text, `aria-label` on interactive elements, proper heading hierarchy
- **Keyboard navigation**: Tabindex management, logical tab order, skip links
- **Responsive**: Mobile-first Tailwind breakpoints (320px to 1440px+)

## Performance Architecture

- **Image optimization**: ResponsiveCarImage (AVIF/WebP fallback), srcSet/sizes, lazy loading, explicit width/height
- **Bundle splitting**: ManualChunks in Vite config (react-vendor, router, framer-motion, gsap, three, icons, supabase, form, helmed, dados)
- **Compression**: Gzip + Brotli pre-compression via vite-plugin-compression
- **Caching**: Vercel Edge CDN, `Cache-Control: max-age=31536000, immutable` for assets, `no-store` for API routes
- **Core Web Vitals Targets**: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (mostly met; LCP needs minor optimization)