import { useCallback, useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { EnhancedButton } from '../components/EnhancedButton';
import { SectionEyebrow } from '../components/home/SectionEyebrow';
import { FaqSection } from '../components/home/FaqSection';
import type { Language } from '../types';

type Translation = (key: string) => string;

/**
 * Premium hero section for the auction verification page.
 */
const AuctionVerificationHero = ({
  language,
  t,
}: {
  language: Language;
  t: Translation;
}) => {
  const [chassisNumber, setChassisNumber] = useState('');
  const [searching, setSearching] = useState(false);
  const [lastResult, setLastResult] = useState<
    | { state: 'idle' | 'searching' | 'found' | 'not_found' | 'error' | 'invalid' | 'provider_unavailable'; data?: any }
    | null
  >(null);
  const lastSubmitRef = useRef(Date.now());

  const handleSearch = useCallback(
    async (value: string) => {
      const trimmed = value.trim();

      if (!trimmed) {
        return;
      }

      const now = Date.now();
      if (now - lastSubmitRef.current < 1000) {
        return;
      }
      lastSubmitRef.current = now;

      setSearching(true);
      setLastResult(null);

      try {
        const response = await fetch('/api/auction/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ chassisNumber: trimmed }),
          credentials: 'include',
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Search failed');
        }

        if (data.found && data.vehicle) {
          setLastResult({
            state: 'found',
            data: {
              manufacturer: data.vehicle.manufacturer || '',
              model: data.vehicle.model || '',
              chassis: data.vehicle.chassis || trimmed,
              year: data.vehicle.year || '',
              engine_displacement: data.vehicle.engine_displacement || '',
              exterior_color: data.vehicle.exterior_color || '',
              transmission: data.vehicle.transmission || '',
              auction_house: data.vehicle.auction_house || '',
              auction_lot: data.vehicle.auction_lot || '',
              auction_grade: data.vehicle.auction_grade || '',
              mileage: data.vehicle.mileage || '',
              thumbnail: data.vehicle.thumbnail || undefined,
              provider: data.provider,
              report_ref: data.report_ref,
            },
          });
        } else if (data.no_record) {
          setLastResult({
            state: 'not_found',
            data: {
              chassis: trimmed,
            },
          });
        } else if (data.invalid) {
          setLastResult({
            state: 'invalid',
            data: {
              message: data.message || 'Invalid chassis number format',
            },
          });
        } else if (data.provider_unavailable) {
          setLastResult({
            state: 'provider_unavailable',
            data: {
              message:
                'We are temporarily unable to retrieve auction records. Please try again shortly.',
            },
          });
        } else {
          setLastResult({
            state: 'error',
            data: {
              message: data.error || 'An unexpected error occurred',
            },
          });
        }
      } catch (err: any) {
        console.error('Chassis search error:', err);
        setLastResult({
          state: 'error',
          data: {
            message: err.message || 'Search failed. Please try again.',
          },
        });
      } finally {
        setSearching(false);
      }
    },
    [language, t]
  );

  useEffect(() => {
  }, [chassisNumber]);

  return (
    <section className="relative py-24 sm:py-32 lg:py-40">
      <div className="container mx-auto max-w-7xl">
        <div
          className="absolute inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_40%_50%_at_20%_40%,rgba(214,0,28,0.08),transparent)]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80"
        />

        <div className="relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <SectionEyebrow>
              {t('auctionVerification.heroTitleEn')}
            </SectionEyebrow>

            <h1 className="font-display text-[clamp(3rem,6vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white sm:text-2xl">
              {t('auctionVerification.heroHeadlineEn')}
            </h1>

            <p className="mt-6 max-w-xl mx-auto text-base leading-relaxed text-white/60 sm:text-lg">
              {t('auctionVerification.heroSubheadEn')}
            </p>

            <div className="mt-12 flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center sm:items-end">
              <div className="w-full sm:max-w-4xl">
                <ChassisSearchInput
                  chassisNumber={chassisNumber}
                  onChange={setChassisNumber}
                  onSearch={handleSearch}
                  searching={searching}
                  t={t}
                />
              </div>

              {lastResult && lastResult.state !== 'searching' && lastResult.state !== 'idle' && (
                <p className="mt-3 text-xs text-muted-foreground text-center sm:text-sm">
                  {getResultMessage(lastResult.state, language, t)}
                </p>
              )}

              <p className="mt-4 text-xs text-muted-foreground text-center sm:text-sm">
                Your chassis number is used to search available auction records. Searches do not guarantee that a historical auction record exists.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Get localized message for result states.
 */
function getResultMessage(
  state: string,
  language: Language,
  t: Translation
): string {
  if (state === 'not_found') {
    return language === 'en'
      ? t('auctionVerification.states.notFoundEn')
      : t('auctionVerification.states.notFoundBn');
  }
  if (state === 'invalid') {
    return language === 'en'
      ? t('auctionVerification.states.invalidEn')
      : t('auctionVerification.states.invalidBn');
  }
  if (state === 'provider_unavailable') {
    return language === 'en'
      ? t('auctionVerification.states.providerUnavailableEn')
      : t('auctionVerification.states.providerUnavailableBn');
  }
  if (state === 'error') {
    return language === 'en'
      ? t('auctionVerification.states.errorEn')
      : t('auctionVerification.states.errorBn');
  }
  if (state === 'found') {
    return language === 'en'
      ? t('auctionVerification.states.foundEn')
      : t('auctionVerification.states.foundBn');
  }
  return '';
}

/**
 * Chassis search input component.
 */
const ChassisSearchInput = ({
  chassisNumber,
  onChange,
  onSearch,
  searching,
  t,
}: {
  chassisNumber: string;
  onChange: (value: string) => void;
  onSearch: (chassis: string) => void;
  searching: boolean;
  t: Translation;
}) => {
  const inputClassName = `block w-full rounded-bezel-lg bg-surface/80 backdrop-blur-xl border border-border/60 px-6 py-5 sm:px-8 sm:py-6 font-display text-3xl font-bold text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background ${searching ? 'disabled:opacity-50' : ''}`;

  const buttonClassName = `inline-flex items-center justify-center rounded-bezel-lg bg-primary px-8 py-4.5 sm:px-10 sm:py-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${searching ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`;

  const labelClassName = `block mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground sm:mb-4 sm:text-sm`;

  return (
    <div className="relative w-full">
      <label htmlFor="chassis-number" className={labelClassName}>
        {t('auctionVerification.chassisLabel')}
      </label>

      <input
        id="chassis-number"
        type="text"
        value={chassisNumber}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('auctionVerification.chassisPlaceholder')}
        className={inputClassName}
        disabled={searching}
        autoComplete="off"
        aria-label={t('auctionVerification.chassisAriaLabel')}
      />

      <button
        type="button"
        onClick={() => onSearch(chassisNumber)}
        disabled={searching || !chassisNumber.trim()}
        className={buttonClassName}
      >
        {searching ? (
          <Search className="h-5 w-5" />
        ) : (
          <Search className="h-5 w-5" />
        )}
        <span className="ml-2 font-semibold tracking-wider">
          {t('auctionVerification.searchButton')}
        </span>
      </button>
    </div>
  );
};

/**
 * Why Auction Verification Matters section.
 */
const WhyVerificationMatters = ({
  language,
  t,
}: {
  language: Language;
  t: Translation;
}) => {
  const enCopy = getEnCopy(t);
  const bnCopy = getbnCopy(t);
  const copy = language === 'en' ? enCopy : bnCopy;

  return (
    <section className="py-24 sm:py-32 lg:py-40 bg-background">
      <div className="container mx-auto max-w-3xl">
        <div className="max-w-2xl mx-auto text-center">
          <SectionEyebrow>
            {t('auctionVerification.whyTitleEn')}
          </SectionEyebrow>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.3] tracking-[-0.02em] text-foreground sm:text-2xl">
            {copy.headline}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {copy.description}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {copy.cards.map((card, index) => (
            <div
              key={index}
              className="flex items-start gap-3 rounded-bezel-lg bg-surface/50 border border-border/40 p-5 sm:p-6 transition-all duration-300 hover:bg-surface/80 hover:border-border/60"
            >
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-bezel-sm bg-primary/10 text-primary">
                <Search className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground tracking-tight">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {card.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * English copy for WhyVerificationMatters.
 */
function getEnCopy(t: Translation) {
  return {
    headline: t('auctionVerification.whyHeadlineEn'),
    description: t('auctionVerification.whyDescriptionEn'),
    cards: [
      {
        title: t('auctionVerification.whyCard1TitleEn'),
        text: t('auctionVerification.whyCard1TextEn'),
      },
      {
        title: t('auctionVerification.whyCard2TitleEn'),
        text: t('auctionVerification.whyCard2TextEn'),
      },
      {
        title: t('auctionVerification.whyCard3TitleEn'),
        text: t('auctionVerification.whyCard3TextEn'),
      },
      {
        title: t('auctionVerification.whyCard4TitleEn'),
        text: t('auctionVerification.whyCard4TextEn'),
      },
      {
        title: t('auctionVerification.whyCard5TitleEn'),
        text: t('auctionVerification.whyCard5TextEn'),
      },
    ],
  };
}

/**
 * Bangla copy for WhyVerificationMatters.
 */
function getbnCopy(t: Translation) {
  return {
    headline: t('auctionVerification.whyHeadlineBn'),
    description: t('auctionVerification.whyDescriptionBn'),
    cards: [
      {
        title: t('auctionVerification.whyCard1TitleBn'),
        text: t('auctionVerification.whyCard1TextBn'),
      },
      {
        title: t('auctionVerification.whyCard2TitleBn'),
        text: t('auctionVerification.whyCard2TextBn'),
      },
      {
        title: t('auctionVerification.whyCard3TitleBn'),
        text: t('auctionVerification.whyCard3TextBn'),
      },
      {
        title: t('auctionVerification.whyCard4TitleBn'),
        text: t('auctionVerification.whyCard4TextBn'),
      },
      {
        title: t('auctionVerification.whyCard5TitleBn'),
        text: t('auctionVerification.whyCard5TextBn'),
      },
    ],
  };
}

/**
 * Supported Manufacturers section.
 */
const SupportedManufacturers = ({
  t,
}: {
  t: Translation;
}) => {
  return (
    <section className="py-24 sm:py-32 lg:py-40 bg-background">
      <div className="container mx-auto max-w-5xl">
        <div className="max-w-2xl mx-auto text-center">
          <SectionEyebrow>
            {t('auctionVerification.manufacturersTitleEn')}
          </SectionEyebrow>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.3] tracking-[-0.02em] text-foreground sm:text-2xl">
            {t('auctionVerification.manufacturersTitleEn')}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('auctionVerification.manufacturersDescriptionEn')}
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-3 justify-center">
          {[
            { id: 'toyota', label: t('manufacturers.toyota') },
            { id: 'honda', label: t('manufacturers.honda') },
            { id: 'nissan', label: t('manufacturers.nissan') },
          ].map((man) => (
            <button
              key={man.id}
              type="button"
              className="inline-flex items-center gap-2 rounded-bezel-sm px-4 py-2 text-xs font-medium transition-colors hover:bg-primary/20 hover:text-primary border border-primary/20"
              aria-label={man.label}
            >
              <span className="font-display">{man.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * How It Works section.
 */
const HowItWorks = ({
  language,
  t,
}: {
  language: Language;
  t: Translation;
}) => {
  const enSteps = [
    {
      number: '1',
      title: t('auctionVerification.steps1TitleEn'),
      text: t('auctionVerification.steps1TextEn'),
    },
    {
      number: '2',
      title: t('auctionVerification.steps2TitleEn'),
      text: t('auctionVerification.steps2TextEn'),
    },
    {
      number: '3',
      title: t('auctionVerification.steps3TitleEn'),
      text: t('auctionVerification.steps3TextEn'),
    },
  ];

  const bnSteps = [
    {
      number: '১',
      title: t('auctionVerification.steps1TitleBn'),
      text: t('auctionVerification.steps1TextBn'),
    },
    {
      number: '২',
      title: t('auctionVerification.steps2TitleBn'),
      text: t('auctionVerification.steps2TextBn'),
    },
    {
      number: '৩',
      title: t('auctionVerification.steps3TitleBn'),
      text: t('auctionVerification.steps3TextBn'),
    },
  ];

  const steps = language === 'en' ? enSteps : bnSteps;

  return (
    <section className="py-24 sm:py-32 lg:py-40 bg-background">
      <div className="container mx-auto max-w-3xl">
        <div className="max-w-2xl mx-auto">
          <SectionEyebrow>
            {t('auctionVerification.howItWorksTitleEn')}
          </SectionEyebrow>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.3] tracking-[-0.02em] text-foreground sm:text-2xl">
            {language === 'en'
              ? t('auctionVerification.howItWorksTitleEn')
              : t('auctionVerification.howItWorksTitleBn')}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="flex flex-col items-center text-center rounded-bezel-lg bg-surface/50 border border-border/40 p-6 sm:p-8 transition-all duration-300 hover:bg-surface/80 hover:border-border/60"
            >
              <span className="font-display text-5xl font-bold tracking-tight mb-3">
                {step.number}
              </span>
              <h3 className="font-display font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * What You'll Receive section.
 */
const WhatYoullReceive = ({
  language,
  t,
}: {
  language: Language;
  t: Translation;
}) => {
  const enFeatures = [
    {
      title: t('auctionVerification.receive1TitleEn'),
      text: t('auctionVerification.receive1TextEn'),
    },
    {
      title: t('auctionVerification.receive2TitleEn'),
      text: t('auctionVerification.receive2TextEn'),
    },
    {
      title: t('auctionVerification.receive3TitleEn'),
      text: t('auctionVerification.receive3TextEn'),
    },
    {
      title: t('auctionVerification.receive4TitleEn'),
      text: t('auctionVerification.receive4TextEn'),
    },
    {
      title: t('auctionVerification.receive5TitleEn'),
      text: t('auctionVerification.receive5TextEn'),
    },
    {
      title: t('auctionVerification.receive6TitleEn'),
      text: t('auctionVerification.receive6TextEn'),
    },
  ];

  const bnFeatures = [
    {
      title: t('auctionVerification.receive1TitleBn'),
      text: t('auctionVerification.receive1TextBn'),
    },
    {
      title: t('auctionVerification.receive2TitleBn'),
      text: t('auctionVerification.receive2TextBn'),
    },
    {
      title: t('auctionVerification.receive3TitleBn'),
      text: t('auctionVerification.receive3TextBn'),
    },
    {
      title: t('auctionVerification.receive4TitleBn'),
      text: t('auctionVerification.receive4TextBn'),
    },
    {
      title: t('auctionVerification.receive5TitleBn'),
      text: t('auctionVerification.receive5TextBn'),
    },
    {
      title: t('auctionVerification.receive6TitleBn'),
      text: t('auctionVerification.receive6TextBn'),
    },
  ];

  const features = language === 'en' ? enFeatures : bnFeatures;

  return (
    <section className="py-24 sm:py-32 lg:py-40 bg-background">
      <div className="container mx-auto max-w-3xl">
        <div className="max-w-2xl mx-auto text-center">
          <SectionEyebrow>
            {t('auctionVerification.receiveTitleEn')}
          </SectionEyebrow>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.3] tracking-[-0.02em] text-foreground sm:text-2xl">
            {language === 'en'
              ? t('auctionVerification.receiveTitleEn')
              : t('auctionVerification.receiveTitleBn')}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {language === 'en'
              ? t('auctionVerification.receiveDescriptionEn')
              : t('auctionVerification.receiveDescriptionBn')}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex items-start gap-3 rounded-bezel-lg bg-surface/50 border border-border/40 p-4 sm:p-5 transition-all duration-300 hover:bg-surface/80 hover:border-border/60"
            >
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-bezel-sm bg-primary/10 text-primary">
                <Search className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {feature.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * USS Auction Information section.
 */
const USSInfoSection = ({
  t,
}: {
  t: Translation;
}) => {
  return (
    <section className="py-24 sm:py-32 lg:py-40 bg-background">
      <div className="container mx-auto max-w-3xl">
        <div className="max-w-2xl mx-auto">
          <SectionEyebrow>
            {t('auctionVerification.ussTitleEn')}
          </SectionEyebrow>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.3] tracking-[-0.02em] text-foreground sm:text-2xl">
            {t('auctionVerification.ussTitleEn')}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('auctionVerification.ussDescriptionEn')}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {t('auctionVerification.ussNoteEn')}
          </p>
        </div>
      </div>
    </section>
  );
};

/**
 * Final CTA section.
 */
const FinalCTA = ({
  language,
  t,
  onFocusChassis,
}: {
  language: Language;
  t: Translation;
  onFocusChassis: () => void;
}) => {
  return (
    <section className="py-24 sm:py-32 lg:py-40">
      <div className="container mx-auto max-w-4xl">
        <div className="bg-primary/10 border-primary/20 border rounded-bezel-lg p-8 sm:p-10 text-center">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[0.95] tracking-[-0.04em] text-primary mb-4">
            {t('auctionVerification.ctaHeadlineEn')}
          </h2>
          <p className="mb-8 text-base leading-relaxed text-white/70 sm:text-lg">
            {t('auctionVerification.ctaSubheadEn')}
          </p>
          <EnhancedButton
            onClick={onFocusChassis}
            theme={language === 'en' ? 'light' : 'dark'}
            className="bg-primary px-8 py-3 sm:px-10 sm:py-4 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t('auctionVerification.ctaButtonEn')}
          </EnhancedButton>
        </div>
      </div>
    </section>
  );
};

/**
 * Main page component.
 */
export const AuctionVerificationPage = () => {
  const { t, language } = useLanguage();
  // @ts-ignore
  const [chassisNumber, setChassisNumber] = useState('');
  const [focusChassis, setFocusChassis] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFocusChassis(true);
    }, 100);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (focusChassis) {
      const timeout2 = setTimeout(() => {
        setFocusChassis(false);
      }, 200);
      return () => clearTimeout(timeout2);
    }
  }, [focusChassis]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AuctionVerificationHero
        language={language}
        t={t}
      />

      <WhyVerificationMatters language={language} t={t} />
      <SupportedManufacturers t={t} />
// @ts-expect-error
      <HowItWorks language={language} t={t} />
      <WhatYoullReceive language={language} t={t} />
      <USSInfoSection language={language} t={t} />
      {/* $FlowFixMe */}
      <FaqSection language={language} hours={t('contact.hours_value')} />

      <FinalCTA
        language={language}
        t={t}
        onFocusChassis={() => setFocusChassis(true)}
      />
    </div>
  );
};