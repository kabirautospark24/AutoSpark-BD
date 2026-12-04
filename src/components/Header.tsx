import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

const EASE_PREMIUM = [0.32, 0.72, 0, 1] as [number, number, number, number];

const headerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: EASE_PREMIUM } },
};

const mobileVariants = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE_PREMIUM } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: EASE_PREMIUM } },
};

export const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  const isHome = location.pathname === '/';
  const isTransparent = isHome && !isScrolled && !isMobileMenuOpen;
  const toneClass = isTransparent ? 'text-white' : 'text-foreground';
  const controlClass = isTransparent
    ? 'border-white/25 text-white hover:bg-white/10'
    : 'border-border text-foreground hover:bg-muted';

  useEffect(() => {
    setActiveLink(location.pathname);
    setIsMobileMenuOpen(false);
    setIsMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMoreOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!moreMenuRef.current?.contains(event.target as Node)) setIsMoreOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMoreOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isMoreOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const focusable = Array.from(
      mobileMenuRef.current?.querySelectorAll<HTMLElement>('a[href], button, [tabindex]') ?? []
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab' || focusable.length === 0) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMobileMenuOpen(false);
    };
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    void import('../utils/AudioManager').then((module) => module.AudioManager.setEnabled(true));
  }, []);

  const primaryLinks = [
    { to: '/inventory', label: t('nav.inventory') },
    { to: '/brands', label: language === 'en' ? 'Brands' : 'ব্র্যান্ড' },
    { to: '/japan-import', label: language === 'en' ? 'Japan import' : 'জাপান আমদানি' },
    { to: '/services', label: t('nav.services') },
    { to: '/about', label: t('nav.about') },
    { to: '/auction-verification', label: language === 'en' ? 'Auction Verification' : 'অ্যাকশন ভেরিফিকেশন' },
  ];

  const secondaryLinks = [
    { to: '/experience', label: language === 'en' ? 'Experience' : 'অভিজ্ঞতা' },
    { to: '/testimonials', label: t('nav.testimonials') },
    { to: '/accessories', label: t('nav.accessories') },
    { to: '/sell', label: language === 'en' ? 'Sell your car' : 'গাড়ি বিক্রয় করুন' },
    { to: '/sparkpilot', label: 'SparkPilot' },
    { to: '/contact', label: t('nav.contact') },
  ];

  const mobileLinks = [{ to: '/', label: t('nav.home') }, ...primaryLinks, ...secondaryLinks];

  const playClick = () => {
    void import('../utils/AudioManager').then((module) => module.AudioManager.playClick());
  };

  const toggleLanguage = () => {
    playClick();
    setLanguage(language === 'en' ? 'bn' : 'en');
  };

  const toggleColorTheme = () => {
    playClick();
    toggleTheme();
  };

  const closeMenu = (to: string) => {
    playClick();
    setActiveLink(to);
    setIsMobileMenuOpen(false);
    setIsMoreOpen(false);
  };

  return (
    <LazyMotion features={domAnimation}>
      <m.header
        initial="hidden"
        animate="visible"
        variants={headerVariants}
        className={`fixed inset-x-0 top-[var(--geo-banner-h,0px)] z-50 pt-[env(safe-area-inset-top,0px)] transition-colors duration-300 ${
          isTransparent
            ? 'border-b border-transparent bg-gradient-to-b from-black/75 via-black/25 to-transparent'
            : 'border-b border-border bg-background/95 backdrop-blur-md'
        }`}
      >
        <nav
          aria-label={language === 'en' ? 'Main navigation' : 'প্রধান নেভিগেশন'}
          className={`container px-5 sm:px-8 ${toneClass}`}
        >
          <div className="flex h-[72px] items-center justify-between gap-6">
            <Link
              to="/"
              onClick={() => closeMenu('/')}
              className="group flex shrink-0 items-center gap-3"
            >
              <img
                src={`${import.meta.env.BASE_URL}logo/logoAS3.svg`}
                alt="Auto Spark BD"
                width={48}
                height={40}
                className="h-9 w-auto object-contain lg:h-10"
              />
              <span className="font-display text-base font-bold tracking-tight sm:text-lg">
                {t('site.title')}
              </span>
            </Link>

            <div className="hidden items-center gap-8 lg:flex">
              {primaryLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => closeMenu(link.to)}
                  aria-current={activeLink === link.to ? 'page' : undefined}
                  className={`relative py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${
                    activeLink === link.to
                      ? 'after:scale-x-100 text-primary dark:text-brand-red-light'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div ref={moreMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsMoreOpen((open) => !open)}
                  aria-haspopup="true"
                  aria-expanded={isMoreOpen}
                  aria-controls="header-more-menu"
                  className={`inline-flex items-center gap-1.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${
                    isMoreOpen ? 'opacity-100' : ''
                  }`}
                >
                  {language === 'en' ? 'More' : 'আরও'}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${isMoreOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isMoreOpen && (
                  <div
                    id="header-more-menu"
                    className="absolute right-0 top-full w-[34rem] border border-border bg-background p-6 text-foreground"
                  >
                    <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary dark:text-brand-red-light">
                      {language === 'en' ? 'Explore more' : 'আরও দেখুন'}
                    </p>
                    <div className="grid grid-cols-2 gap-x-10 gap-y-1">
                      {secondaryLinks.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => closeMenu(link.to)}
                          className="border-b border-border py-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={toggleColorTheme}
                aria-label={
                  language === 'en'
                    ? theme === 'dark'
                      ? 'Switch to light mode'
                      : 'Switch to dark mode'
                    : theme === 'dark'
                      ? 'হালকা মোডে যান'
                      : 'অন্ধকার মোডে যান'
                }
                className={`hidden h-9 w-9 items-center justify-center border transition-colors sm:inline-flex ${controlClass}`}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={language === 'en' ? 'Toggle language' : 'ভাষা পরিবর্তন করুন'}
                className={`inline-flex h-9 items-center gap-1.5 border px-3 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${controlClass}`}
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {language === 'en' ? 'EN' : 'BN'}
              </button>
              <Link
                to="/contact"
                onClick={() => closeMenu('/contact')}
                className="hidden h-10 items-center bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
              >
                {t('nav.contact')}
              </Link>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((open) => !open)}
                aria-label={
                  language === 'en'
                    ? isMobileMenuOpen
                      ? 'Close navigation menu'
                      : 'Open navigation menu'
                    : isMobileMenuOpen
                      ? 'নেভিগেশন মেনু বন্ধ করুন'
                      : 'নেভিগেশন মেনু খুলুন'
                }
                aria-expanded={isMobileMenuOpen}
                aria-controls="header-mobile-menu"
                className={`inline-flex h-10 w-10 items-center justify-center border transition-colors lg:hidden ${controlClass}`}
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </nav>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <m.div
              ref={mobileMenuRef}
              id="header-mobile-menu"
              variants={mobileVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-x-0 top-full h-[calc(100dvh-var(--geo-banner-h,0px)-72px)] overflow-y-auto overscroll-contain border-t border-border bg-background text-foreground"
              aria-label={language === 'en' ? 'Mobile navigation' : 'মোবাইল নেভিগেশন'}
            >
              <div className="container px-5 py-8 sm:px-8">
                <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary dark:text-brand-red-light">
                  {language === 'en' ? 'Navigate' : 'নেভিগেট'}
                </p>
                <div className="divide-y divide-border border-y border-border">
                  {mobileLinks.map((link, index) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => closeMenu(link.to)}
                      aria-current={activeLink === link.to ? 'page' : undefined}
                      className="flex items-baseline gap-5 py-4"
                    >
                      <span className="w-6 text-[10px] font-semibold tracking-[0.2em] text-primary dark:text-brand-red-light">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`font-display text-2xl tracking-tight sm:text-3xl ${
                          activeLink === link.to
                            ? 'text-primary dark:text-brand-red-light'
                            : 'text-foreground'
                        }`}
                      >
                        {link.label}
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-8 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={toggleColorTheme}
                    className={`inline-flex h-11 flex-1 items-center justify-center gap-2 border text-sm font-medium transition-colors ${controlClass}`}
                  >
                    {theme === 'dark' ? (
                      <Sun className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Moon className="h-4 w-4" aria-hidden="true" />
                    )}
                    {theme === 'dark'
                      ? language === 'en'
                        ? 'Light mode'
                        : 'হালকা মোড'
                      : language === 'en'
                        ? 'Dark mode'
                        : 'অন্ধকার মোড'}
                  </button>
                  <Link
                    to="/contact"
                    onClick={() => closeMenu('/contact')}
                    className="inline-flex h-11 flex-1 items-center justify-center bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {t('nav.contact')}
                  </Link>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </m.header>
    </LazyMotion>
  );
};
