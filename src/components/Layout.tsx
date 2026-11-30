import { ReactNode, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { MessageCircle, Phone } from 'lucide-react';
import CompositeFAB from './ui/CompositeFAB';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { GeoBanner } from './GeoBanner';
import { PageHead } from './PageHead';
import { Breadcrumbs } from './Breadcrumbs';
import { matchRoute } from '../lib/seo';

interface LayoutProps {
  children: ReactNode;
}

// Pages that ship their own breadcrumb trail inside the page body.
const ROUTES_WITH_OWN_BREADCRUMBS = [/^\/product\//, /^\/vehicle\//];

const SparkPilotWidget = lazyWithRetry(() =>
  import('../sparkai/components/SparkPilotWidget').then((m) => ({ default: m.SparkPilotWidget }))
);
const CustomCursor = lazyWithRetry(() =>
  import('./CustomCursor').then((m) => ({ default: m.CustomCursor }))
);
const AmbientBackdrop = lazyWithRetry(() =>
  import('./motion/AmbientBackdrop').then((m) => ({ default: m.AmbientBackdrop }))
);
const ScrollMotionController = lazyWithRetry(() =>
  import('./motion/ScrollMotionController').then((m) => ({ default: m.ScrollMotionController }))
);

export const Layout = ({ children }: LayoutProps) => {
  const { pathname } = useLocation();
  const [chromeReady, setChromeReady] = useState(false);

  useEffect(() => {
    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => setChromeReady(true));
    });
    return () => {
      cancelAnimationFrame(frame1);
      if (frame2) cancelAnimationFrame(frame2);
    };
  }, []);
  // The assistant route is app-like: its own chrome fills the viewport,
  // so the site header/footer/floating actions step aside.
  const isAppRoute = pathname === '/sparkpilot';
  const whatsappNumber = '8801760401605';
  const whatsappMessage = encodeURIComponent('Hello! I would like to inquire about your vehicles.');

  const route = matchRoute(pathname);
  const showBreadcrumbs =
    !isAppRoute &&
    route.breadcrumbs &&
    route.breadcrumbs.length > 1 &&
    !ROUTES_WITH_OWN_BREADCRUMBS.some((re) => re.test(pathname));

  return (
    <div className="site-shell min-h-dvh flex flex-col bg-background text-foreground transition-colors duration-300">
      {chromeReady && (
        <Suspense fallback={null}>
          {!isAppRoute && <AmbientBackdrop />}
          {!isAppRoute && <ScrollMotionController />}
          <CustomCursor />
        </Suspense>
      )}
      {/* Skip link for keyboard users */}
      <a
        href="#main-content"
        className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:rounded-md"
      >
        Skip to content
      </a>
      {/* Regional notice: in flow above the fixed header; header offsets via --geo-banner-h */}
      {!isAppRoute && <GeoBanner />}
      {!isAppRoute && <Header />}
      {/* Route-driven head tags: title, description, canonical, share image, schema.
          Rendered before the page content so page-level overrides take precedence. */}
      <PageHead />
      <main id="main-content" className={`flex-grow relative z-10 ${isAppRoute ? 'min-h-0' : ''}`}>
        {showBreadcrumbs && (
          <div className="border-b border-border bg-card/60 backdrop-blur-sm">
            <div className="container mx-auto px-4 py-3">
              <Breadcrumbs items={route.breadcrumbs!} />
            </div>
          </div>
        )}
        {isAppRoute ? children : <div className="page-motion">{children}</div>}
      </main>
      {!isAppRoute && <Footer />}

      {/* Floating actions + assistant are site chrome: hidden on the app route */}
      {!isAppRoute && (
        <CompositeFAB
          actions={[
            {
              href: `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`,
              ariaLabel: 'Contact on WhatsApp',
              icon: <MessageCircle className="h-5 w-5 text-emerald-500 sm:h-6 sm:w-6" />,
              bgClass: 'border border-border bg-card text-foreground hover:bg-muted',
            },
            {
              href: `tel:+8801760401605`,
              ariaLabel: 'Call showroom',
              icon: <Phone className="h-5 w-5 sm:h-6 sm:w-6" />,
              bgClass: 'bg-primary text-primary-foreground hover:bg-primary/90',
            },
          ]}
          position="left"
          posClass="left-4 sm:left-6"
          stackIndex={0}
          baseOffsetPx={16}
          gapPx={12}
          sizePx={56}
        />
      )}
      {!isAppRoute && (
        <Suspense fallback={null}>
          <SparkPilotWidget />
        </Suspense>
      )}
    </div>
  );
};
