import { useState, useEffect } from 'react';

type CookieCategory =
  | 'necessary'
  | 'analytics'
  | 'marketing';

type CookieConsentState = {
  acceptedCategories: Record<CookieCategory, boolean>;
  hasConsented: boolean;
  hasRejectedOptional: boolean;
};

const NecessaryCookies: CookieCategory[] = ['necessary'];
const OptionalCookies: CookieCategory[] = ['analytics', 'marketing'];

const cookieConsentKey = 'autosparkbd-cookie-consent';

const defaultState: CookieConsentState = {
  acceptedCategories: {
    necessary: true, // Necessary cookies always accepted
    analytics: false,
    marketing: false,
  },
  hasConsented: false,
  hasRejectedOptional: false,
};

export function useCookieConsent() {
  const [state, setState] = useState<CookieConsentState>(() => {
    // Try to load persisted consent from localStorage
    try {
      const stored = localStorage.getItem(cookieConsentKey);
      if (stored) {
        const parsed = JSON.parse(stored) as CookieConsentState;
        // Validate structure
        if (
          parsed.acceptedCategories &&
          parsed.hasConsented !== undefined &&
          parsed.hasRejectedOptional !== undefined
        ) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore localStorage errors
    }
    return defaultState;
  });

  // Persist consent state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(cookieConsentKey, JSON.stringify(state));
    } catch (e) {
      // Ignore localStorage errors
    }
  }, [state]);

  const acceptAll = () => {
    setState({
      acceptedCategories: {
        necessary: true,
        analytics: true,
        marketing: true,
      },
      hasConsented: true,
      hasRejectedOptional: true,
    });
  };

  const rejectOptional = () => {
    setState({
      acceptedCategories: {
        necessary: true,
        analytics: false,
        marketing: false,
      },
      hasConsented: true,
      hasRejectedOptional: true,
    });
  };

  const customizePreferences = (categories: Partial<Record<CookieCategory, boolean>>) => {
    setState({
      acceptedCategories: {
        necessary: true, // Necessary always on
        ...state.acceptedCategories,
        ...categories,
      },
      hasConsented: true,
      hasRejectedOptional: true,
    });
  };

  const declineAllOptional = () => {
    setState({
      acceptedCategories: {
        necessary: true,
        analytics: false,
        marketing: false,
      },
      hasConsented: true,
      hasRejectedOptional: true,
    });
  };

  return {
    state,
    acceptAll,
    rejectOptional,
    customizePreferences,
    declineAllOptional,
    NecessaryCookies,
    OptionalCookies,
  };
}

/**
 * Component that conditionally loads scripts based on cookie consent.
 * Usage: <ConsentedScript categories={['analytics', 'marketing']} src="..." />
 */
export const ConsentedScript = ({
  categories,
  src,
  children,
  ...props
}: {
  categories: CookieCategory[];
  src: string;
  children?: React.ReactNode;
  [key: string]: any;
}) => {
  const {
    state: { acceptedCategories },
  } = useCookieConsent();

  // Check if all required categories are consented
  const hasConsent = categories.every(
    (cat) => acceptedCategories[cat] !== false
  );

  if (!hasConsent) return null;

  // If already loaded, just render children or src
  const alreadyLoaded = React.useRef(false);

  if (!alreadyLoaded.current && children) {
    alreadyLoaded.current = true;
    return <div>{children}</div>;
  }

  return (
    <script
      src={src}
      {...props}
      strategy="afterInteractive"
      // Skip loading if not consented
    />
  );
};

/**
 * Main Cookie Consent Banner component.
 */
export function CookieConsentBanner() {
  const {
    state,
    acceptAll,
    rejectOptional,
    customizePreferences,
    NecessaryCookies,
    OptionalCookies,
  } = useCookieConsent();

  return (
    <div
      id="cookie-consent-banner"
      role="alert"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: '#050505',
        color: '#f5f5f4',
        padding: '16px 24px',
        zIndex: 9999,
        borderTop: '1px solid #333',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: 'Outfit, system-ui, -apple-system, sans-serif',
        fontSize: '14px',
      }}
    >
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: '14px' }}>
          We use cookies to enhance your browsing experience.{' '}
          <span style={{ color: '#D6001C', fontWeight: 'bold' }}>{'Necessary cookies are always enabled.'}</span>{' '}
                              {state.acceptedCategories.analytics 
            ? 'Analytics cookies are also accepted.'
            : state.acceptedCategories.marketing 
              ? 'Marketing cookies are also accepted.'
              : 'You can accept all optional cookies or customize your preferences.'}
        </p>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={acceptAll}
          style={{
            background: '#D6001C',
            color: '#fff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '13px',
          }}
        >
          Accept All
        </button>
        <button
          onClick={rejectOptional}
          style={{
            background: 'transparent',
            color: '#888',
            border: '1px solid #555',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Reject Optional
        </button>
        <button
          onClick={() => {
            // In a full implementation, this would open a preference modal
            // For now, show a simplified version
            customizePreferences({
              analytics: window.confirm('Allow analytics cookies?'),
              marketing: window.confirm('Allow marketing cookies?'),
            });
          }}
          style={{
            background: 'transparent',
            color: '#888',
            border: '1px solid #555',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Customize
        </button>
      </div>
    </div>
  );
}