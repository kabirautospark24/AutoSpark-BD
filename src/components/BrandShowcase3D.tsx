import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ALL_VEHICLES } from '../data/allVehicles';
import { useLanguage } from '../contexts/LanguageContext';

const BRAND_SPOTLIGHTS = [
  {
    name: 'TOYOTA',
    slug: 'toyota',
    headline: { en: 'Built for every journey', bn: 'প্রতিটি যাত্রার জন্য তৈরি' },
    description: {
      en: 'Explore the Toyota vehicles currently listed in our catalogue, from SUVs to hybrids.',
      bn: 'আমাদের বর্তমান ক্যাটালগে থাকা টয়োটা বাহনগুলো দেখুন, SUV থেকে হাইব্রিড পর্যন্ত।',
    },
  },
  {
    name: 'HONDA',
    slug: 'honda',
    headline: { en: 'Precision in every detail', bn: 'প্রতিটি বিবরণে নিখুঁততা' },
    description: {
      en: 'Discover Honda vehicles listed by Auto Spark BD with full specifications and pricing.',
      bn: 'অটো স্পার্ক বিডি তালিকাভুক্ত হোন্ডা বাহনগুলো বিস্তারিত বিবরণ ও মূল্য সহ দেখুন।',
    },
  },
  {
    name: 'NISSAN',
    slug: 'nissan',
    headline: { en: 'Confidence on every road', bn: 'প্রতিটি রাস্তায় আত্মবিশ্বাস' },
    description: {
      en: 'Browse the Nissan models available in our current vehicle catalogue.',
      bn: 'আমাদের বর্তমান বাহন ক্যাটালগে উপলব্ধ নিসান মডেলগুলো দেখুন।',
    },
  },
] as const;

const brandImage = (slug: string) => {
  const vehicles = ALL_VEHICLES.filter((vehicle) => vehicle.brand_name.toLowerCase() === slug);
  const image = vehicles.flatMap((vehicle) => vehicle.images ?? []).find((item) => item.is_primary);
  return image?.image_url || vehicles[0]?.images?.[0]?.image_url || '/hero/hero-poster.webp';
};

export default function BrandShowcase3D() {
  const { language } = useLanguage();

  return (
    <section className="relative overflow-hidden border-y border-border bg-card py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-foreground">
              {language === 'en' ? 'Brand spotlight' : 'ব্র্যান্ড স্পটলাইট'}
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {language === 'en'
                ? 'Japanese vehicles we list'
                : 'আমরা যে জাপানি বাহন তালিকাভুক্ত করি'}
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              {language === 'en'
                ? 'Select a make to see the current models and their full details.'
                : 'বর্তমান মডেল ও তাদের বিস্তারিত বিবরণ দেখতে একটি ব্র্যান্ড বেছে নিন।'}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {BRAND_SPOTLIGHTS.map((spotlight) => {
              const count = ALL_VEHICLES.filter(
                (vehicle) => vehicle.brand_name.toLowerCase() === spotlight.slug
              ).length;

              return (
                <article
                  key={spotlight.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={brandImage(spotlight.slug)}
                      alt={spotlight.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
                        {spotlight.name}
                      </p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {language === 'en' ? `${count} listed` : `${count} টি তালিকাভুক্ত`}
                      </p>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
                      {spotlight.headline[language]}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                      {spotlight.description[language]}
                    </p>
                    <Link
                      to={`/brands/${spotlight.slug}`}
                      className="mt-6 inline-flex items-center justify-between rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>
                        {language === 'en'
                          ? `Explore ${spotlight.name}`
                          : `${spotlight.name} দেখুন`}
                      </span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
