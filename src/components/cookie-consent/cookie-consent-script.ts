// Cookie consent script - runs after React app mounts
// This ensures the banner is interactive and consent preferences persist

(() => {
  try {
    // Wait for React to be ready
    let maxAttempts = 50;
    let attempt = 0;

    const checkAndInitialize = () => {
      attempt++;
      const win = window as Window & { AutoSparkCookieConsentInitialized?: boolean };
      if (win.AutoSparkCookieConsentInitialized) return;
      win.AutoSparkCookieConsentInitialized = true;

      const banner = document.getElementById('cookie-consent-banner');
      if (!banner) return;

      // If banner is already hidden, something else initialized it
      if (banner.style.display === 'none') return;

      // Initialize from localStorage if exists
      let state: any = null;
      try {
        const stored = localStorage.getItem('autosparkbd-cookie-consent');
        if (stored) state = JSON.parse(stored);
      } catch (e) {
        // Ignore
      }

      // Default state if nothing stored
      if (!state) {
        state = {
          necessary: true,
          analytics: false,
          marketing: false,
          hasConsented: false,
          hasRejectedOptional: false,
        };
        try {
          localStorage.setItem('autosparkbd-cookie-consent', JSON.stringify(state));
        } catch (e) {
          // Ignore
        }
      }

      // Apply initial state - necessary cookies always active
      const updateBannerUI = (s: any) => {
        const acceptAllBtn = document.getElementById('accept-all') as HTMLButtonElement | null;
        const rejectOptionalBtn = document.getElementById('reject-optional') as HTMLButtonElement | null;
        const customizeBtn = document.getElementById('customize') as HTMLButtonElement | null;
        const p = banner.querySelector('p');

        // Show necessary status
        if (p) {
          p.innerHTML = 'We use cookies to enhance your browsing experience. ' +
            'Necessary cookies are always enabled. ' +
            (s.analytics ? 'Analytics cookies are also accepted. ' : '') +
            (s.marketing ? 'Marketing cookies are also accepted. ' : '') +
            'You can make your choice below.';
        }

        // Enable/disable buttons based on state
        if (acceptAllBtn) {
          acceptAllBtn.onclick = () => {
            state = {
              necessary: true,
              analytics: true,
              marketing: true,
              hasConsented: true,
              hasRejectedOptional: true,
            };
            try { localStorage.setItem('autosparkbd-cookie-consent', JSON.stringify(state)); } catch (e) {}
            updateBannerUI(state);
            loadConsentedScripts();
          };
          acceptAllBtn.disabled = false;
        }
        if (rejectOptionalBtn) {
          rejectOptionalBtn.onclick = () => {
            state = {
              necessary: true,
              analytics: false,
              marketing: false,
              hasConsented: true,
              hasRejectedOptional: true,
            };
            try { localStorage.setItem('autosparkbd-cookie-consent', JSON.stringify(state)); } catch (e) {}
            updateBannerUI(state);
            loadConsentedScripts();
          };
          rejectOptionalBtn.disabled = false;
        }
        if (customizeBtn) {
          customizeBtn.onclick = () => {
            const allowAnalytics = window.confirm('Allow analytics cookies?');
            const allowMarketing = window.confirm('Allow marketing cookies?');
            state = {
              necessary: true,
              analytics: allowAnalytics,
              marketing: allowMarketing,
              hasConsented: true,
              hasRejectedOptional: true,
            };
            try { localStorage.setItem('autosparkbd-cookie-consent', JSON.stringify(state)); } catch (e) {}
            updateBannerUI(state);
            loadConsentedScripts();
          };
          customizeBtn.disabled = false;
        }
      };

      const loadConsentedScripts = () => {
        // Only load non-essential scripts after valid consent
        if (state.analytics) {
          // Load Google Analytics / Plausible / etc.
          const gaScript = document.createElement('script');
          gaScript.src = 'https://www.googletagmanager.com/gtag/js?id-GA_MEASUREMENT_ID';
          gaScript.async = true;
          gaScript.onload = () => {
            const w = window as Window & { dataLayer?: unknown[] };
            w.dataLayer = w.dataLayer || [];
            const gtag = (...args: unknown[]) => {
              w.dataLayer = w.dataLayer || [];
              w.dataLayer.push(args);
            };
            gtag('js', new Date());
            gtag('config', 'GTM-ID');
          };
          document.head.appendChild(gaScript);
        }

        if (state.marketing) {
          // Load marketing pixels / Facebook / etc.
          const fbScript = document.createElement('script');
          fbScript.src = 'https://connect.facebook.net/en_US/fbevents.js';
          fbScript.async = true;
          document.head.appendChild(fbScript);
        }
      };

      // Initially, only necessary "scripts" (functional) are active
      // No third-party scripts load before consent
      updateBannerUI(state);
    };

    // Try interval-based init
    const interval = setInterval(() => {
      if (attempt >= maxAttempts) clearInterval(interval);
      checkAndInitialize();
    }, 100);
  } catch (e) {
    // Best-effort only
  }
})();