// Analytics configuration for AutoSpark BD
// This module provides a privacy-conscious analytics integration that:
// - Respects cookie consent (only loads after user agrees)
// - Supports multiple analytics providers via configuration
// - Keeps tracking IDs in environment configuration, not hardcoded
// - Can be swapped without changing component code

// Supported analytics providers
export type AnalyticsProvider = 'plausible' | 'cloudflare' | 'ga4' | 'none';

// Analytics configuration type
export type AnalyticsConfig = {
  /** The analytics provider to use. Set via VITE_ANALYTICS_PROVIDER. */
  provider: AnalyticsProvider;

  /** Your Plausible analytics domain (e.g., "autosparkbd.plausible.io"). */
  plausibleDomain?: string;

  /** Your Cloudflare account ID (for Cloudflare Web Analytics). */
  cloudflareAccountId?: string;

  /** Your GA4 measurement ID (e.g., "G-ABC123"). */
  ga4MeasurementId?: string;
};

/**
 * Default configuration - no analytics enabled by default.
 * Override via environment variables or module re-export.
 */
export const defaultConfig: AnalyticsConfig = {
  provider: 'none',
};

/**
 * Get the current analytics configuration.
 * Reads from Vite environment variables.
 */
export function getConfig(): AnalyticsConfig {
  // In a real deployment, this would read from import.meta.env
  const provider = import.meta.env.VITE_ANALYTICS_PROVIDER as AnalyticsProvider || 'none';
  const config: AnalyticsConfig = { provider };
  if (provider === 'plausible' && import.meta.env.VITE_ANALYTICS_PLAUSIBLE_DOMAIN) {
    config.plausibleDomain = import.meta.env.VITE_ANALYTICS_PLAUSIBLE_DOMAIN;
  }
  if (provider === 'cloudflare' && import.meta.env.VITE_ANALYTICS_CLOUDFLARE_ACCOUNT_ID) {
    config.cloudflareAccountId = import.meta.env.VITE_ANALYTICS_CLOUDFLARE_ACCOUNT_ID;
  }
  if (provider === 'ga4' && import.meta.env.VITE_ANALYTICS_GA4_MEASUREMENT_ID) {
    config.ga4MeasurementId = import.meta.env.VITE_ANALYTICS_GA4_MEASUREMENT_ID;
  }
  return config;
}

/**
 * Track a page view.
 * Should only be called after cookie consent is given.
 * @param path The page path (e.g., '/', '/inventory')
 * @param title The page title
 */
export function trackPageView(path: string, title: string): void {
  const config = getConfig();
  if (config.provider === 'none') return;

  // Dispatch a custom event that can be listened to by
  // a separate analytics script or extension
  const event = new CustomEvent('autospark-analytics:pageview', {
    detail: { path, title, provider: config.provider },
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(event);
}

/**
 * Track a custom event.
 * @param name The event name
 * @param payload Additional data to track
 */
export function trackEvent(name: string, payload: Record<string, unknown>): void {
  const config = getConfig();
  if (config.provider === 'none') return;

  const event = new CustomEvent('autospark-analytics:event', {
    detail: { name, payload, provider: config.provider },
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(event);
}

/**
 * P-04: Consented script wrapper - only loads analytics scripts
 * after valid cookie consent. Used in the cookie consent handler.
 * @param provider The analytics provider key
 * @param config The analytics configuration
 */
export const ConsentedAnalytics = ({
  provider,
  onLoad,
}: {
  provider: AnalyticsProvider;
  onLoad?: (config: AnalyticsConfig) => void;
}) => {
  const config = getConfig();

  // Only render if the configured provider matches
  if (config.provider !== provider) return null;

  // If already loaded, don't re-render
  const alreadyLoaded = React.useRef<boolean>(false);
  if (alreadyLoaded.current) return null;
  alreadyLoaded.current = true;

  // Call the onLoad callback with the current config
  if (onLoad) onLoad(config);

  return null;
};

/**
 * Pre-built consented script component for common providers.
 * Used in the cookie consent banner's loadConsentedScripts function.
 */

// Factory function to create a pageview tracker for the given provider
function createPageviewTracker(provider: AnalyticsProvider) {
  return (path: string, title: string) => {
    trackPageView(path, title);
  };
}

/**
 * Analytics banner placeholder - shown when analytics are blocked by cookie consent.
 * Can be replaced with a custom component.
 * Note: This component uses JSX and must be placed in a .tsx file or compiled
 * with a JSX transformer. For now, it is documented here but not exported.
 */
export const AnalyticsStatus = null;
/** Deprecated: Use custom component in a .tsx file for analytics status display. */

/**
 * Analytics configuration example.
 * In production, this would be set via Vite environment variables:
 * - VITE_ANALYTICS_PROVIDER=plausible
 * - VITE_ANALYTICS_PLAUSIBLE_DOMAIN=autosparkbd.plausible.io
 * - VITE_ANALYTICS_CLOUDFLARE_ACCOUNT_ID=abc123
 * - VITE_ANALYTICS_GA4_MEASUREMENT_ID=G-ABC123
 *
 * Example .env entry:
 * VITE_ANALYTICS_PROVIDER=plausible
 * VITE_ANALYTICS_PLAUSIBLE_DOMAIN=autosparkbd.plausible.io
 */
export const ANALYTICS_CONFIG_EXAMPLE = {
  provider: 'plausible' as const,
  plausibleDomain: 'autosparkbd.plausible.io',
  cloudflareAccountId: import.meta.env.VITE_CLOUDFLARE_ACCOUNT_ID,
  ga4MeasurementId: import.meta.env.VITE_GA4_MEASUREMENT_ID,
};

/**
 * Initialize analytics after cookie consent is given.
 * This should be called from the cookie consent handler's loadConsentedScripts function.
 * @param provider The analytics provider to initialize
 */
export function initAnalytics(provider: AnalyticsProvider): void {
  // Set the provider in localStorage so it persists across page visits
  try {
    localStorage.setItem('autospark-analytics-provider', provider);
    // Dispatch event so the single-page app can re-initialize
    const event = new CustomEvent('autospark-analytics:init', {
      detail: { provider },
      bubbles: true,
    });
    window.dispatchEvent(event);
  } catch (e) {
    // Ignore localStorage errors in private/browser-locally modes
  }
}

/**
 * Get the saved analytics provider from localStorage, if any.
 */
export function getSavedProvider(): AnalyticsProvider | null {
  try {
    const saved = localStorage.getItem('autospark-analytics-provider');
    if (saved && ['plausible', 'cloudflare', 'ga4', 'none'].includes(saved)) {
      return saved as AnalyticsProvider;
    }
  } catch (e) {
    // Ignore
  }
  return null;
}