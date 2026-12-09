import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useDeviceCapability } from '../hooks/useDeviceCapability';
import type { Testimonial, Vehicle } from '../types';
import { carSlides } from '../data/carSlides';
import { env } from '../lib/env';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { LazySection } from '../components/LazySection';
import { TrustStrip } from '../components/home/TrustStrip';
import { ScrollReveal } from '../components/motion';

// Below-the-fold homepage sections are code-split so they stay out of the
// initial entry chunk and are only fetched when scrolled near the viewport.
const FeaturedVehicles = lazyWithRetry(() => import('../components/home/FeaturedVehicles'));
const CarMatcher = lazyWithRetry(() =>
  import('../components/home/CarMatcher').then((m) => ({ default: m.CarMatcher }))
);
const FinanceCalculator = lazyWithRetry(() =>
  import('../components/home/FinanceCalculator').then((m) => ({ default: m.FinanceCalculator }))
);
const ImportJourney = lazyWithRetry(() =>
  import('../components/home/ImportJourney').then((m) => ({ default: m.ImportJourney }))
);
const OwnershipBento = lazyWithRetry(() =>
  import('../components/home/OwnershipBento').then((m) => ({ default: m.OwnershipBento }))
);
const SparkPilotSpotlight = lazyWithRetry(() =>
  import('../components/home/SparkPilotSpotlight').then((m) => ({ default: m.SparkPilotSpotlight }))
);
const FaqSection = lazyWithRetry(() =>
  import('../components/home/FaqSection').then((m) => ({ default: m.FaqSection }))
);

type Translation = (key: string) => string;

const useReducedMotion = () => {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mediaQuery.matches);
    const handler = (event: MediaQueryListEvent) => setPrefersReduced(event.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReduced;
};

const HeroContent = ({ language, t }: { language: string; t: Translation }) => (
  <div className="container px-6 pb-24 sm:px-8 md:pb-0 md:pt-28">
    <div className="max-w-4xl">
      <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
        <span className="h-px w-10 bg-primary" aria-hidden="true" />
        {language === 'en' ? 'Auto Spark · Rajshahi' : 'অটো স্পার্ক · রাজশাহী'}
      </p>
      <h1 className="font-display text-[clamp(3.1rem,8vw,7.4rem)] font-bold leading-[0.86] tracking-[-0.06em] text-white">
        {language === 'en' ? (
          <>
            Curated cars.
            <br />
            Considered care.
          </>
        ) : (
          <>
            নির্বাচিত গাড়ি।
            <br />
            সুচিন্তিত সেবা।
          </>
        )}
      </h1>
      <p className="mt-8 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
        {language === 'en'
          ? 'Japanese vehicles, clear specifications and a service-minded team in Rajshahi. Start with the cars, or tell us what you need.'
          : 'রাজশাহীতে জাপানি গাড়ি, স্পষ্ট তথ্য এবং সেবামনস্ক দল। গাড়ি দিয়ে শুরু করুন অথবা আপনার প্রয়োজন আমাদের জানান।'}
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/inventory"
          className="group inline-flex h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary/90"
        >
          {t('hero.browse')}
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <Link
          to="/services"
          className="inline-flex h-12 items-center justify-center border border-white/25 px-6 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/60 hover:bg-white/10"
        >
          {t('hero.book_service')}
        </Link>
      </div>
    </div>
  </div>
);

const HERO_POSTER_URL = `${import.meta.env.BASE_URL}hero/hero-poster.webp`;
const HERO_VIDEO_URL = `${import.meta.env.BASE_URL}hero/toyota-promo`;

interface HeroVideoSource {
  primary: string;
  fallback: string | null;
}

const getHeroVideoSource = (): HeroVideoSource => {
  const width = typeof window === 'undefined' ? 1280 : window.innerWidth;
  const conn = (
    navigator as Navigator & {
      connection?: { effectiveType?: string; saveData?: boolean };
    }
  ).connection;
  const constrained =
    conn?.saveData === true ||
    conn?.effectiveType === '2g' ||
    conn?.effectiveType === 'slow-2g';
  const tier = constrained || width < 768 ? '480p' : width < 1600 ? '720p' : '1080p';
  const webm = `${HERO_VIDEO_URL}-${tier}.webm`;
  const mp4 = `${HERO_VIDEO_URL}-${tier}.mp4`;

  let supportsWebm = false;
  if (typeof document !== 'undefined') {
    const probe = document.createElement('video');
    const support = probe.canPlayType('video/webm; codecs="vp9"');
    supportsWebm = support === 'probably' || support === 'maybe';
  }

  return supportsWebm ? { primary: webm, fallback: mp4 } : { primary: mp4, fallback: null };
};

const VideoHero = ({ children }: { children: React.ReactNode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isInViewRef = useRef(true);
  const sourceInitializedRef = useRef(false);
  const fallbackSrcRef = useRef<string | null>(null);
  const attemptedFallbackRef = useRef(false);
  const retryTimerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hasVideoError, setHasVideoError] = useState(false);

  const clearRetry = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const playIfVisible = useCallback(() => {
    const video = videoRef.current;
    if (!video || hasVideoError || prefersReducedMotion) return;
    if (document.hidden || !isInViewRef.current) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;

    if (!video.paused) return;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          clearRetry();
        })
        .catch(() => {
          clearRetry();
          retryTimerRef.current = window.setTimeout(() => {
            retryTimerRef.current = null;
            playIfVisible();
          }, 600);
        });
    }
  }, [clearRetry, hasVideoError, prefersReducedMotion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || sourceInitializedRef.current) return;
    sourceInitializedRef.current = true;

    // Respect data-saver and reduced-motion: keep the preloaded poster and
    // skip downloading the multi-MB hero video entirely. This protects LCP
    // and bandwidth on constrained devices.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const connection = (
      navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean } }
    ).connection;
    const constrained =
      connection?.saveData === true ||
      connection?.effectiveType === '2g' ||
      connection?.effectiveType === 'slow-2g';
    if (reduce || constrained) return;

    const source = getHeroVideoSource();
    fallbackSrcRef.current = source.fallback;
    attemptedFallbackRef.current = false;
    video.src = source.primary;
    video.load();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (prefersReducedMotion) {
      clearRetry();
      video.pause();
      return;
    }

    playIfVisible();

    const handleVisibility = () => {
      if (document.hidden) {
        video.pause();
      } else {
        playIfVisible();
      }
    };
    const handleResume = () => playIfVisible();
    const handleGesture = () => playIfVisible();
    const handleStall = () => playIfVisible();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pageshow', handleResume);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture);
    video.addEventListener('stalled', handleStall);
    video.addEventListener('suspend', handleStall);
    video.addEventListener('waiting', handleStall);

    return () => {
      clearRetry();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pageshow', handleResume);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      video.removeEventListener('stalled', handleStall);
      video.removeEventListener('suspend', handleStall);
      video.removeEventListener('waiting', handleStall);
    };
  }, [clearRetry, playIfVisible, prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        isInViewRef.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video) return;

        if (entry.isIntersecting) {
          playIfVisible();
        } else {
          video.pause();
        }
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [playIfVisible]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-black">
      <img
        src={HERO_POSTER_URL}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        loading="eager"
        decoding="async"
        {...({ fetchpriority: 'high' } as Record<string, string>)}
      />
      <div className="absolute inset-[-2%]" style={{ transform: 'scale(1.02)' }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          disablePictureInPicture
          disableRemotePlayback
          onLoadedData={playIfVisible}
          onLoadedMetadata={playIfVisible}
          onPlaying={() => {
            clearRetry();
          }}
          onPause={() => {
            playIfVisible();
          }}
          onCanPlay={playIfVisible}
          onStalled={playIfVisible}
          onWaiting={playIfVisible}
          onSuspend={playIfVisible}
          onEnded={() => {
            const video = videoRef.current;
            if (video) video.currentTime = 0;
            playIfVisible();
          }}
          onError={() => {
            const video = videoRef.current;
            const fallback = fallbackSrcRef.current;
            if (video && fallback && !attemptedFallbackRef.current) {
              attemptedFallbackRef.current = true;
              fallbackSrcRef.current = null;
              video.src = fallback;
              video.load();
              playIfVisible();
              return;
            }
            setHasVideoError(true);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            hasVideoError ? 'opacity-0' : 'opacity-100'
          }`}
        />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.58) 44%, rgba(0,0,0,0.12) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent"
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-full items-end md:items-center">{children}</div>
    </div>
  );
};

const LightweightHero = ({ language, t }: { language: string; t: Translation }) => (
  <div className="relative h-dvh overflow-hidden hero-lite-bg">
    <img
      src={HERO_POSTER_URL}
      alt="Premium car showcase"
      className="absolute inset-0 h-full w-full object-cover opacity-40"
      loading="eager"
      decoding="async"
      {...({ fetchpriority: 'high' } as Record<string, string>)}
      width={1600}
      height={900}
    />
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.64) 45%, rgba(0,0,0,0.22) 100%)',
      }}
      aria-hidden="true"
    />
    <div className="relative z-10 flex h-full w-full items-end md:items-center">
      <HeroContent language={language} t={t} />
    </div>
  </div>
);

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary dark:text-brand-red-light sm:text-[11px]">
    <span className="h-px w-8 bg-primary" aria-hidden="true" />
    {children}
  </p>
);

export const HomePage = () => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const device = useDeviceCapability();

  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [mounted, setMounted] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const featuredSectionRef = useRef<HTMLDivElement>(null);

  const brands = Array.from(new Set(carSlides.map((slide) => slide.brand)));

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchFeaturedVehicles = useCallback(async () => {
    try {
      // Avoid downloading the ~57 KB (gz) Supabase SDK when no backend is
      // configured for this build — common for previews/local demos.
      if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) {
        setFeaturedVehicles([]);
        return;
      }
      const { supabase } = await import('../lib/supabase');
      if (!supabase) {
        setFeaturedVehicles([]);
        return;
      }
      const { data, error } = await supabase
        .from('vehicles')
        .select('*, images:vehicle_images(*)')
        .eq('is_featured', true)
        .eq('is_available', true)
        .limit(12);
      if (error) {
        if (import.meta.env.DEV) console.warn('fetchFeaturedVehicles supabase error:', error);
        setFeaturedVehicles([]);
        return;
      }
      if (data) setFeaturedVehicles(data);
    } catch (error) {
      if (import.meta.env.DEV) console.warn('fetchFeaturedVehicles failed:', error);
      setFeaturedVehicles([]);
    }
  }, []);

  const fetchTestimonials = useCallback(async () => {
    try {
      if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) {
        setTestimonials([]);
        return;
      }
      const { supabase } = await import('../lib/supabase');
      if (!supabase) {
        setTestimonials([]);
        return;
      }
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_approved', true)
        .eq('is_featured', true)
        .limit(3);
      if (error) {
        if (import.meta.env.DEV) console.warn('fetchTestimonials supabase error:', error);
        setTestimonials([]);
        return;
      }
      if (data) setTestimonials(data);
    } catch (error) {
      if (import.meta.env.DEV) console.warn('fetchTestimonials failed:', error);
      setTestimonials([]);
    }
  }, []);

  useEffect(() => {
    void fetchFeaturedVehicles();
    void fetchTestimonials();
  }, [fetchFeaturedVehicles, fetchTestimonials]);

  const scrollToFeatured = () => {
    featuredSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-dvh bg-background text-foreground" data-no-motion>
      <section className="relative h-dvh overflow-hidden bg-black">
        {mounted ? (
          <VideoHero>
            <HeroContent language={language} t={t} />
          </VideoHero>
        ) : (
          <LightweightHero language={language} t={t} />
        )}
        <div className="absolute bottom-8 right-6 z-20 hidden text-right lg:block">
          <p className="text-[10px] uppercase tracking-[0.24em] text-white/50">
            {language === 'en' ? 'Current focus' : 'বর্তমান ফোকাস'}
          </p>
          <p className="mt-2 font-display text-xl tracking-tight text-white/90">
            Prado · Harrier · Crown
          </p>
        </div>
        <button
          type="button"
          onClick={scrollToFeatured}
          className="absolute bottom-7 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-white/60 transition-colors hover:text-white md:flex"
        >
          <span>{language === 'en' ? 'Scroll' : 'নিচে যান'}</span>
          <span className="h-8 w-px bg-white/30" aria-hidden="true" />
        </button>
      </section>

      <TrustStrip language={language} />

      <div ref={featuredSectionRef} id="featured" className="scroll-mt-24">
        <LazySection minHeight="500px" rootMargin="300px">
          <FeaturedVehicles
            vehicles={featuredVehicles}
            theme={theme}
            language={language}
            supportsRichAnimations={device.supportsRichAnimations}
          />
        </LazySection>
      </div>

      <LazySection minHeight="420px" rootMargin="300px">
        <CarMatcher language={language} />
      </LazySection>

      <section className="border-y border-border bg-background">
        <div className="container">
          <ScrollReveal className="py-20 sm:py-28">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <Eyebrow>{language === 'en' ? '02 / Begin' : '০২ / শুরু'}</Eyebrow>
                <h2 className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground">
                  {language === 'en'
                    ? 'Choose how you want to begin.'
                    : 'আপনি কীভাবে শুরু করতে চান?'}
                </h2>
              </div>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                {language === 'en'
                  ? 'Browse the current collection, explore import options, or arrange service with the same team you deal with at the showroom.'
                  : 'বর্তমান সংগ্রহ দেখুন, আমদানির বিকল্প ঘুরে দেখুন, বা শোরুমের একই দলের সাথে সেবার ব্যবস্থা করুন।'}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid border-t border-border lg:grid-cols-3">
            {[
              {
                number: '01',
                title: language === 'en' ? 'Explore inventory' : 'ইনভেন্টরি দেখুন',
                description:
                  language === 'en'
                    ? 'Current cars with images, specifications and clear pricing.'
                    : 'ছবি, স্পেসিফিকেশন ও স্পষ্ট দামসহ বর্তমান গাড়ি।',
                to: '/inventory',
              },
              {
                number: '02',
                title: language === 'en' ? 'Japan import' : 'জাপান আমদানি',
                description:
                  language === 'en'
                    ? 'Understand the import path before you commit to a vehicle.'
                    : 'গাড়ি নির্বাচনের আগে আমদানি প্রক্রিয়া সম্পর্কে জানুন।',
                to: '/japan-import',
              },
              {
                number: '03',
                title: language === 'en' ? 'Service & care' : 'সেবা ও যত্ন',
                description:
                  language === 'en'
                    ? 'Book maintenance and keep your vehicle in the right hands.'
                    : 'রক্ষণাবেক্ষণের সময় নির্ধারণ করুন ও গাড়িটি যত্নে রাখুন।',
                to: '/services',
              },
            ].map((item) => (
              <Link
                key={item.number}
                to={item.to}
                className="group flex min-h-[280px] flex-col justify-between border-b border-border p-8 transition-colors duration-300 hover:bg-primary/5 lg:border-b-0 lg:border-r lg:p-10"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                    {item.number}
                  </span>
                  <ArrowUpRight
                    className="h-5 w-5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary dark:group-hover:text-brand-red-light"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="font-display text-3xl font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <LazySection minHeight="480px" rootMargin="300px">
        <FinanceCalculator language={language} />
      </LazySection>

      <section className="bg-background py-20 sm:py-28">
        <div className="container">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>{language === 'en' ? '04 / Brands' : '০৪ / ব্র্যান্ড'}</Eyebrow>
              <h2 className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground">
                {language === 'en' ? 'Familiar names. Clear choices.' : 'চেনা নাম। স্পষ্ট পছন্দ।'}
              </h2>
            </div>
            <Link
              to="/brands"
              className="group inline-flex items-center gap-3 self-start border-b border-border pb-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {language === 'en' ? 'All brands' : 'সব ব্র্যান্ড'}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
          <div className="mt-14 grid grid-cols-2 border-t border-border sm:grid-cols-3 lg:grid-cols-4">
            {brands.map((brand, index) => (
              <div
                key={brand}
                className="flex min-h-[140px] items-center border-b border-border px-4 sm:border-r sm:px-6"
              >
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="mt-3 font-display text-2xl tracking-tight text-foreground sm:text-3xl">
                    {brand}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LazySection minHeight="480px" rootMargin="300px">
        <ImportJourney language={language} />
      </LazySection>

      <section className="bg-background py-20 sm:py-28">
        <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <Eyebrow>{language === 'en' ? '06 / Standard' : '০৬ / মানদণ্ড'}</Eyebrow>
            <h2 className="font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground">
              {language === 'en'
                ? 'A considered way to buy and maintain.'
                : 'কেনা ও যত্নের সুচিন্তিত পদ্ধতি।'}
            </h2>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {[
              {
                title: language === 'en' ? 'Curated selection' : 'নির্বাচিত সংগ্রহ',
                description:
                  language === 'en'
                    ? 'Japanese models chosen for clear history, specification and everyday usability.'
                    : 'স্পষ্ট ইতিহাস, স্পেসিফিকেশন ও দৈনিক ব্যবহারের জন্য বাছাই করা জাপানি মডেল।',
              },
              {
                title: language === 'en' ? 'Details before the visit' : 'সাক্ষাৎ এর আগে বিবরণ',
                description:
                  language === 'en'
                    ? 'Images, pricing and key details are available on each listing before you arrive.'
                    : 'আসার আগেই প্রতিটি লিস্টিংয়ে ছবি, দাম ও প্রয়োজনীয় তথ্য পাওয়া যায়।',
              },
              {
                title: language === 'en' ? 'Service after handover' : 'হস্তান্তরের পর সেবা',
                description:
                  language === 'en'
                    ? 'Maintenance requests go to the same team that knows the cars on the floor.'
                    : 'রক্ষণাবেক্ষণের অনুরোধ যায় সেই দলের কাছে, যারা শোরুমের গাড়িগুলো চেনেন।',
              },
            ].map((item, index) => (
              <div key={item.title} className="grid gap-5 py-8 sm:grid-cols-[auto_1fr] sm:gap-10">
                <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LazySection minHeight="480px" rootMargin="300px">
        <OwnershipBento language={language} hours={t('contact.hours_value')} />
      </LazySection>

      {testimonials.length > 0 && (
        <section className="bg-background py-20 sm:py-28">
          <div className="container">
            <Eyebrow>{language === 'en' ? '08 / Owners' : '০৮ / মালিক'}</Eyebrow>
            <h2 className="max-w-3xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground">
              {language === 'en' ? 'In their words.' : 'তাদের কথায়।'}
            </h2>
            <div className="mt-14 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <figure key={testimonial.id} className="flex flex-col justify-between">
                  <blockquote className="text-lg leading-relaxed text-foreground">
                    “
                    {language === 'en'
                      ? testimonial.review_en
                      : testimonial.review_bn || testimonial.review_en}
                    ”
                  </blockquote>
                  <figcaption className="mt-8 border-t border-border pt-5">
                    <p className="text-sm font-semibold text-foreground">
                      {language === 'en'
                        ? testimonial.customer_name
                        : testimonial.customer_name_bn || testimonial.customer_name}
                    </p>
                    {testimonial.vehicle_purchased && (
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        {testimonial.vehicle_purchased}
                      </p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <LazySection minHeight="420px" rootMargin="300px">
        <SparkPilotSpotlight language={language} />
      </LazySection>

      <LazySection minHeight="420px" rootMargin="300px">
        <FaqSection language={language} hours={t('contact.hours_value')} />
      </LazySection>

      <section className="bg-background py-20 sm:py-28">
        <div className="container grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <Eyebrow>{language === 'en' ? '11 / Visit' : '১১ / সাক্ষাৎ'}</Eyebrow>
            <h2 className="font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground">
              {language === 'en' ? 'See the cars in person.' : 'গাড়িগুলো সামনাসামনি দেখুন।'}
            </h2>
            <div className="mt-10 divide-y divide-border border-y border-border">
              {[
                {
                  icon: <MapPin className="h-5 w-5" aria-hidden="true" />,
                  label: language === 'en' ? 'Address' : 'ঠিকানা',
                  value:
                    'AutoSpark, Station Road, Near Shuvo Petroleum, Sheroil, Ghoramara, Boalia, Rajshahi 6207',
                },
                {
                  icon: <Clock className="h-5 w-5" aria-hidden="true" />,
                  label: language === 'en' ? 'Hours' : 'সময়',
                  value: t('contact.hours_value'),
                },
                {
                  icon: <Phone className="h-5 w-5" aria-hidden="true" />,
                  label: language === 'en' ? 'Contact' : 'যোগাযোগ',
                  value: '+880 1760-401605 · autosparkbd@gmail.com',
                },
              ].map((item) => (
                <div key={item.label} className="flex gap-5 py-5">
                  <span className="mt-0.5 text-primary">{item.icon}</span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <a
              href="https://www.google.com/maps/place/Auto+Spark/@24.3744264,88.6135805,17z"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex items-center gap-3 border-b border-primary pb-2 text-sm font-semibold text-primary dark:text-brand-red-light"
            >
              {language === 'en' ? 'Get directions' : 'দিকনির্দেশনা পান'}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
          <div className="relative min-h-[420px] overflow-hidden border border-border bg-muted">
            {mapLoaded ? (
              <iframe
                title="Auto Spark showroom location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3644.7574123456!2d88.6135805!3d24.3744264!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39fbeffd47dfded9%3A0x46c8c45692f9a6c1!2sAuto%20Spark!5e0!3m2!1sen!2sbd!4v1234567890123"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: '420px' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <button
                type="button"
                onClick={() => setMapLoaded(true)}
                className="absolute inset-0 flex min-h-[420px] w-full flex-col items-center justify-center gap-4 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] text-foreground transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label={
                  language === 'en'
                    ? 'Load Auto Spark showroom map'
                    : 'অটো স্পার্ক শোরুমের মানচিত্র লোড করুন'
                }
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold uppercase tracking-[0.18em]">
                  {language === 'en' ? 'Load map' : 'মানচিত্র লোড করুন'}
                </span>
                <span className="max-w-[240px] text-xs leading-relaxed text-muted-foreground">
                  {language === 'en'
                    ? 'Station Road, Near Shuvo Petroleum, Sheroil, Rajshahi'
                    : 'স্টেশন রোড, শুভ পেট্রোলিয়ামের কাছে, শেরইল, রাজশাহী'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-primary py-20 text-primary-foreground sm:py-28">
        <div className="container flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/80 sm:text-[11px]">
              <span className="h-px w-8 bg-white/80" aria-hidden="true" />
              {language === 'en' ? '12 / Next step' : '১২ / পরবর্তী পদক্ষেপ'}
            </p>
            <h2 className="max-w-3xl font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.05em] text-white">
              {language === 'en' ? 'Find the car. Make the call.' : 'গাড়ি খুঁজুন। সিদ্ধান্ত নিন।'}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75">
              {language === 'en'
                ? 'Browse current stock or speak with the showroom directly.'
                : 'বর্তমান স্টক দেখুন বা সরাসরি শোরুমের সাথে কথা বলুন।'}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/inventory"
              className="inline-flex h-12 items-center justify-center bg-white px-6 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
            >
              {language === 'en' ? 'Browse inventory' : 'ইনভেন্টরি দেখুন'}
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center justify-center border border-white/40 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {language === 'en' ? 'Contact us' : 'যোগাযোগ করুন'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
