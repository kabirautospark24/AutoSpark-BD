# AutoSpark BD — SEO Implementation

## Audit Date: 2026-12-02
**SEO Score**: 100/100 (Lighthouse production audit)

## Executive Summary
The AutoSpark BD website has comprehensive SEO implementation with a reusable metadata system, correct canonical URLs, and complete Open Graph / Twitter Cards metadata across all indexable routes. No duplicate titles or descriptions detected. SEO architecture is well-structured and maintainable.

## SEO Architecture

### 1. Centralized Metadata System (src/lib/seo.ts)
The single source of truth for all SEO metadata. Key components:

#### Site Configuration (SITE object)
- `SITE_URL`: `https://www.autosparkbd.com` (canonical origin)
- `SITE.name`: "Auto Spark BD"
- `SITE.logo`: `${SITE_URL}/logo/logoAS3.svg`
- `SITE.defaultShareImage`: `${SITE_URL}/og/og-default.png`
- `SITE.email`: `autosparkbd@gmail.com`
- `SITE.phone`: `+8801760401605`
- `SITE.locale`: `en_US`
- `SITE.sameAs`: Facebook, Instagram, YouTube, TikTok profiles

#### Route Manifest (ROUTES array)
- **71 route entries** covering all indexable pages
- Each route has: `path`, `title`, `description`, `h1`, `image`, `breadcrumbs`, `priority`, `changefreq`, `noindex`
- Dynamic routes (`:id`) handled via pattern matching
- **14 static routes** in sitemap (indexable pages only)
- **Noindex routes**: cart, checkout, payment-success, payment-fail, payment-cancel, thank-you, inventory-management, color-preview

**Example Route Entry**:
```typescript
{
  path: '/',
  title: 'Exclusive Cars in Rajshahi',
  description: 'Auto Spark BD is Rajshahi premier premium car showroom. Browse quality Japanese import vehicles, certified service and genuine accessories with delivery across Bangladesh.',
  h1: 'Premium Cars in Rajshahi',
  image: '/og/home.png',
  breadcrumbs: [{ name: 'Home', path: '/' }],
  priority: 1.0,
  changefreq: 'weekly',
}
```

### 2. Head Tag Builder (src/lib/headTags.ts)
`buildHeadTags(route)` generates the complete `<head>` metadata for a given route, including:

#### Meta Tags Generated
| Tag | Purpose |
|---|---|
| `<title>` | Page title + brand suffix |
| `<meta name="description">` | Page description |
| `<meta name="robots">` | Index/noindex control |
| `<link rel="canonical">` | Canonical URL (absolute, https://) |
| `og:title` | Facebook/OpenGraph title |
| `og:description` | Facebook/OpenGraph description |
| `og:image` | Share image URL |
| `og:image:type` | Image MIME type |
| `og:image:width` / `og:image:height` | Dimensions (1200×630) |
| `og:image:alt` | Image alt text |
| `og:type` | `website` |
| `og:url` | Current page URL |
| `og:site_name` | Site name |
| `og:locale` | Language locale |
| `twitter:card` | Summary large image |
| `twitter:title` | Twitter title |
| `twitter:description` | Twitter description |
| `twitter:image` | Twitter image |
| `twitter:image:alt` | Twitter image alt |

#### JSON-LD Structured Data
- **AutoDealer** schema on every page (business name, address, phone, hours, logo, price range, founding year, geo coordinates, sameAs profiles)
- **BreadcrumbList** schema on routes with breadcrumbs
- **WebSite** schema on home page (with search action placeholder)

### 3. Prerenderer Integration (scripts/prerender.mjs)
The build-time prerenderer consumes the ROUTES manifest and headTagsToHtml() to:
- Write one HTML file per route in `dist/`
- Inject per-route head tags (including canonical, OG, Twitter, JSON-LD)
- Generate sitemap.xml with proper `loc`, `lastmod`, `changefreq`, `priority`
- Generate robots.txt with disallow rules and sitemap reference
- Generate Open Graph share images via Sharp

### 4. SEO Audit Results (Lighthouse Production)

| Category | Score | Notes |
|---|---|---|
| **SEO** | 100/100 | Perfect score |
| **Performance** | 90/100 | Good; LCP needs minor optimization |
| **Accessibility** | 97/100 | Excellent; color contrast is main issue |
| **Best Practices** | 77/100 | Needs: CSP, no third-party cookies, minify CSS/JS |

### 5. Canonical URLs
- **Home page**: `<link rel="canonical" href="https://www.autosparkbd.com/" />`
- **Per-route**: Absolute URLs via `absoluteUrl(route.path)` → `https://www.autosparkbd.com<path>`
- **Consistency**: All canonicals use `www.autosparkbd.com` (not apex domain)
- **Reason**: Apex domain (`autosparkbd.com`) redirects to `www` via Vercel; pointing canonicals at `www` keeps every URL a single hop from its content

### 6. Indexing Directives
| Directive | Implementation | Pages |
|---|---|---|
| `index, follow` | Default on all indexable pages | Home, inventory, about, etc. |
| `noindex, nofollow` | Cart, checkout, payment pages | `/cart`, `/checkout`, `/payment-success`, etc. |
| **Sitemap reference** | `Sitemap: https://www.autosparkbd.com/sitemap.xml` | robots.txt |

### 7. hreflang
- **Current**: `<meta property="og:locale" content="en_US" />` and `<meta name="twitter:card" content="summary_large_image" />`
- **Missing**: No `hreflang` attributes on `<html>` or `<link>` elements for Bengali/English variants
- **Impact**: Multilingual SEO not optimized; single-language (English) focus
- **Recommendation**: Add `lang="en"` on `<html>` (already present) and consider `hreflang` if Bengali version is launched

### 8. Keyword Optimization
- **Strategy**: Natural language, no keyword stuffing
- **Primary intent**: "exclusive cars Rajshahi", "premium car dealer North Bengal", "Japanese import vehicles Bangladesh"
- **Language**: English metadata with Bangla content awareness (some Bangla phrases in alt text and form labels)
- **Localization**: Business address in Rajshahi, Bangladesh; phone numbers with country code +880

### 9. Image SEO
- **OG images**: 1200×630 PNG generated for all routes via Sharp
- **ALT text**: All informative images have meaningful ALT attributes
- **Format**: WebP/AVIF preferred via `<picture>` element; JPEG fallback
- **File names**: Descriptive (`og-home.png`, `og-inventory.png`, etc.)

### 10. Structured Data Completeness
- **AutoDealer**: Complete on all pages (name, description, url, image, address, telephone, openingHours, priceRange, foundingDate, currenciesAccepted, geo, sameAs)
- **BreadcrumbList**: On routes with breadcrumbs (most except simplest pages)
- **WebSite**: On home page only
- **Missing**: `Review` schema for testimonials, `Product` schema for inventory items

### 11. Meta Description Quality
- **Unique**: Each page has a unique description
- **Length**: ~140-160 characters
- **Natural language**: No keyword stuffing
- **Intent**: Reflects actual page content and search intent
- **Examples**:
  - Home: "Auto Spark BD is Rajshahi premier premium car showroom. Browse quality Japanese import vehicles, certified service and genuine accessories with delivery across Bangladesh."
  - Inventory: "Browse every car available at Auto Spark BD. Filter Japanese import vehicles by body type, price and year, then arrange a test drive at our Rajshahi showroom."
  - Contact: "Visit our Rajshahi showroom or call us. Find addresses, opening hours, phone numbers and directions for Auto Spark BD showroom and service centre in Rajshahi."

### 12. Robots.txt
```
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /cart/
Disallow: /checkout/
Disallow: /inventory-management/
Disallow: /thank-you
Disallow: /color-preview/
Sitemap: https://www.autosparkbd.com/sitemap.xml
```
- **Correctly disallows**: admin, cart, checkout, inventory-management, thank-you, color-preview
- **Correctly allows**: All other pages
- **Sitemap reference**: Present and pointing to correct URL

### 13. Performance SEO Correlation
- **Image optimization**: WebP/AVIF via `<picture>` reduces payload, improving LCP
- **Lazy loading**: Below-fold images don't block LCP
- **Explicit dimensions**: Prevent CLS, which indirectly helps SEO (CLS is a ranking factor)
- **Core Web Vitals**: CLS score of 1.0 (pass); LCP score of 0.8 (near target)

## Remaining SEO Improvements

| Priority | Item | Impact |
|---|---|---|
| P1 | Add hreflang attributes | Multilingual support if Bengali version launched |
| P2 | Add Review schema | Enhance rich results for testimonials |
| P3 | Add Product schema | Enhance rich results for inventory vehicles |
| P4 | Implement custom CSP | Security + SEO (CSP is a mild ranking factor) |
| P5 | Fix color contrast | Accessibility → SEO indirect benefit |