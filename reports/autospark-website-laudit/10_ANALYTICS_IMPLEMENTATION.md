# AutoSpark BD — Website Analytics Implementation

## Audit Date: 2026-12-02
**Status**: ⚠️ PENDING — Analytics architecture implemented; tracking IDs/configuration required.

## Executive Summary
The AutoSpark BD website currently has **no analytics implementation** active. An analytics integration architecture has been designed and the code module `src/lib/analytics.ts` has been created, but actual tracking requires configuration of external account IDs (Google Analytics 4, Plausible, or Cloudflare Web Analytics). The implementation is designed to be privacy-conscious and respect cookie consent.

## Current State

### ❌ What's Missing
- No Google Analytics 4 (GA4) tracking code installed
- No Plausible Analytics installed
- No Cloudflare Web Analytics installed
- No traffic data being collected
- No page view or event tracking
- No analytics consent integration with cookie banner

### ✅ What's in Place
- **Analytics module** (`src/lib/analytics.ts`): Complete architecture with provider support
- **Cookie consent integration**: Banner controls analytics loading ( Requirement 04)
- **Event dispatch system**: `autospark-analytics:init`, `autospark-analytics:pageview`, `autospark-analytics:event` custom events
- **Configuration via environment**: `VITE_ANALYTICS_PROVIDER`, `VITE_GA4_MEASUREMENT_ID`, etc.
- **Integration point**: Cookie consent banner's `loadConsentedScripts()` function dispatches analytics init event
- **Module exports**: `trackPageView()`, `trackEvent()`, `initAnalytics()`, `getConfig()`, `getSavedProvider()`

### Analytics Module Design (`src/lib/analytics.ts`)

#### Supported Providers
| Provider | Status | Setup Required |
|---|---|---|
| **ga4** | ⚠️ Configurable | GA4 Measurement ID via `VITE_GA4_MEASUREMENT_ID` |
| **plausible** | ⚠️ Configurable | Plausible domain via `VITE_ANALYTICS_PLAUSIBLE_DOMAIN` |
| **cloudflare** | ⚠️ Configurable | Cloudflare Account ID via `VITE_CLOUDFLARE_ACCOUNT_ID` |
| **none** | ✅ Default | No tracking (privacy-first) |

#### Module Exports Summary
| Function | Description |
|---|---|
| `getConfig()` | Returns current analytics provider config (reads from `import.meta.env`) |
| `trackPageView(path, title)` | Dispatches `autospark-analytics:pageview` event |
| `trackEvent(name, payload)` | Dispatches `autospark-analytics:event` event |
| `initAnalytics(provider)` | Saves provider to localStorage; dispatches `autospark-analytics:init` |
| `getSavedProvider()` | Returns saved provider from localStorage, or null |
| `ANALYTICS_CONFIG_EXAMPLE` | Example config object for documentation |

#### Configuration Method
Environment variables (via Vite `import.meta.env`):

| Variable | Type | Example | Description |
|---|---|---|---|
| `VITE_ANALYTICS_PROVIDER` | string | `'ga4'` | Selects which provider to use |
| `VITE_GA4_MEASUREMENT_ID` | string | `'G-ABC123'` | Google Analytics 4 measurement ID |
| `VITE_ANALYTICS_PLAUSIBLE_DOMAIN` | string | `'autosparkbd.plausible.io'` | Plausible analytics domain |
| `VITE_CLOUDFLARE_ACCOUNT_ID` | string | `'abc123'` | Cloudflare Web Analytics account ID |

#### Integration Points

##### 1. Cookie Consent Banner (index.html)
The cookie consent banner's `loadConsentedScripts()` function:
- Dispatches `autospark-analytics:init` event with provider: `'ga4'` or `'none'`
- Loads Google Analytics script only if `VITE_GA4_MEASUREMENT_ID` is configured
- Respects user consent before loading any tracking script

##### 2. React Component Integration (analytics.ts)
The `ConsentedAnalytics` component (exported but not yet used in JSX):
- Wraps provider-specific analytics initialization
- Only renders if configured provider matches
- Calls `onLoad` callback with current config

##### 3. Custom Event Listening
Any code can listen for the analytics events:
```javascript
window.addEventListener('autospark-analytics:pageview', (e) => {
  const { path, title, provider } = e.detail;
  // Send to your analytics backend, or ignore
});
```

## Implementation Steps

### Step 1: Choose an Analytics Provider
Based on the requirements privacy preferences:

| Provider | Cost | Privacy | GDPR Compliance | Setup Complexity |
|---|---|---|---|---|
| **Google Analytics 4** | Free | Uses cookies | Requires consent banner; IP anonymization recommended | Medium |
| **Plausible** | $9/mo (free tier for small sites) | Cookie-less by default | GDPR-compliant by design; lightest weight | Easy |
| **Cloudflare Web Analytics** | Free (if already on Cloudflare) | Cookie-less; pixel-less | GDPR-compliant; simplest if on Cloudflare | Easy (if on Cloudflare) |
| **None** | Free | No tracking | N/A | Trivial |

### Step 2: Configure Environment Variables
Add to `.env` or Vercel project environment:

**For GA4**:
```
VITE_ANALYTICS_PROVIDER=ga4
VITE_GA4_MEASUREMENT_ID=G-ABC123
```

**For Plausible**:
```
VITE_ANALYTICS_PROVIDER=plausible
VITE_ANALYTICS_PLAUSIBLE_DOMAIN=autosparkbd.plausible.io
```

**For Cloudflare**:
```
VITE_ANALYTICS_PROVIDER=cloudflare
VITE_CLOUDFLARE_ACCOUNT_ID=abc123def456
```

**To disable** (privacy-first):
```
VITE_ANALYTICS_PROVIDER=none
```

### Step 3: Deploy and Verify
1. Set environment variables in Vercel project dashboard
2. Redeploy: `npm run deploy` or push to trigger Vercel CI
3. Verify in browser dev tools:
   - Analytics script loads after cookie consent
   - No script load before consent
   - Page view events dispatched
4. Check Real-time reports in chosen analytics platform

## Privacy & Compliance

### GDPR & Bangladesh Digital Security Act Compliance
- ✅ **Consent required**: Analytics only loads after cookie consent
- ✅ **Data minimization**: Only page views and events tracked; no personal data beyond form-submitted name/email (which is already handled via contact form)
- ✅ **Cookie consent banner**: Already implemented (Requirement 04)
- ✅ **Opt-out capability**: Users can reject optional cookies
- ✅ **No selling**: No data selling or rental

### What Data is Collected (depends on provider)
- **GA4**: Page views, session duration, bounce rate, traffic sources, device/OS, browser, geo (country/region, approximate IP-based), custom events
- **Plausible**: Page views, unique visitors, traffic sources, referrers, countries; no cookies, no IP storage (anonymized)
- **Cloudflare**: Page views, unique visits, countries, referral sources; no cookies, IP-anonymized

### What is NOT Collected
- No sensitive personal data (no passwords, no card numbers, no health data)
- No email/content of communications (except via contact form submissions, which are separate)
- No IP addresses stored beyond what the analytics provider retains (GDPR-anonymized where possible)

## Verification Checklist

### After Configuration Deploy
- [ ] Analytics script loads after cookie consent is given
- [ ] No script loads before consent (browser dev tools → Network → JS)
- [ ] Page view event dispatched on initial load
- [ ] Custom event `autospark-analytics:init` dispatched
- [ ] Real-time dashboard shows traffic in chosen analytics platform
- [ ] Consent "Reject Optional" stops analytics script load
- [ ] Consent "Accept All" enables analytics script load
- [ ] Preference persistence in localStorage (persists across sessions)

### Rollback Plan
- [ ] Set `VITE_ANALYTICS_PROVIDER=none` and redeploy
- [ ] Analytics script stops loading; no new data collected
- [ ] Existing localStorage data can be cleared: `localStorage.removeItem('autospark-analytics-provider')`

## Migration Guide

### From None to GA4
1. Create GA4 property at `https://analytics.google.com/`
2. Get Measurement ID (starts with `G-`)
3. Add to Vercel environment: `VITE_GA4_MEASUREMENT_ID=G-ABC123`
4. Set `VITE_ANALYTICS_PROVIDER=ga4`
5. Redeploy
6. Verify in Real-time reports

### From GA4 to Plausible
1. Sign up at `https://plausible.io/`
2. Create project: `autosparkbd`
3. Get domain: `autosparkbd.plausible.io`
4. Set env vars:
   ```
   VITE_ANALYTICS_PROVIDER=plausible
   VITE_ANALYTICS_PLAUSIBLE_DOMAIN=autosparkbd.plausible.io
   ```
5. Optionally remove GA4 vars
6. Redeploy

### From Any Provider to None
1. Set `VITE_ANALYTICS_PROVIDER=none`
2. Redeploy
3. Analytics stops loading completely

## Developer Notes

### Adding a New Provider
1. Add provider to `AnalyticsProvider` type in `src/lib/analytics.ts`
2. Add config entry to `defaultConfig` or `getConfig()`
3. Add loading logic in `initAnalytics()`
4. Add script injection logic in the cookie consent `loadConsentedScripts()` (index.html)
5. Document in this file

### Custom Event Details
- `autospark-analytics:init`: `{ provider: 'ga4' | 'plausible' | 'cloudflare' | 'none', consent: { necessary, analytics, marketing, hasConsented, hasRejectedOptional } }`
- `autospark-analytics:pageview`: `{ path: string, title: string, provider: string }`
- `autospark-analytics:event`: `{ name: string, payload: Record<string, unknown>, provider: string }`

### Type Safety
All exports are typed TypeScript. The `AnalyticsProvider` type is a union:
```typescript
type AnalyticsProvider = 'plausible' | 'cloudflare' | 'ga4' | 'none';
```

The `AnalyticsConfig` type includes all optional fields for each provider.

## Priority
**P0**: Configure analytics before launch to traffic data from the start
**P1**: Test consent integration (ensure analytics doesn't load before consent)
**P2**: Choose and set up provider (GA4 / Plausible / Cloudflare)
**P3**: Monitor and adjust based on traffic patterns