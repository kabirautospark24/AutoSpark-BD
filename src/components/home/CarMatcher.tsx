import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { carSlides } from '../../data/carSlides';
import { formatPrice } from '../../utils/format';
import type { Language } from '../../types';
import { ScrollReveal } from '../motion';
import { SectionEyebrow } from './SectionEyebrow';

type Props = {
  language: Language;
};

type BudgetKey = 'any' | 'under30' | '30to50' | 'over50';
type BodyKey = 'any' | 'sedan' | 'suv' | 'mpv';
type FuelKey = 'any' | 'hybrid' | 'petrol';

type Group = {
  id: string;
  label: { en: string; bn: string };
  options: { key: string; en: string; bn: string }[];
};

const BUDGETS: Group = {
  id: 'budget',
  label: { en: 'Budget', bn: 'বাজেট' },
  options: [
    { key: 'any', en: 'Any', bn: 'যেকোনো' },
    { key: 'under30', en: 'Under ৳30 lakh', bn: '৳৩০ লাখের নিচে' },
    { key: '30to50', en: '৳30–50 lakh', bn: '৳৩০–৫০ লাখ' },
    { key: 'over50', en: '৳50 lakh+', bn: '৳৫০ লাখ+' },
  ],
};

const BODIES: Group = {
  id: 'body',
  label: { en: 'Body', bn: 'বডি' },
  options: [
    { key: 'any', en: 'Any', bn: 'যেকোনো' },
    { key: 'sedan', en: 'Sedan', bn: 'সেডান' },
    { key: 'suv', en: 'SUV / Crossover', bn: 'এসইউভি / ক্রসওভার' },
    { key: 'mpv', en: 'MPV', bn: 'এমপিভি' },
  ],
};

const FUELS: Group = {
  id: 'fuel',
  label: { en: 'Fuel', bn: 'ফুয়েল' },
  options: [
    { key: 'any', en: 'Any', bn: 'যেকোনো' },
    { key: 'hybrid', en: 'Hybrid', bn: 'হাইব্রিড' },
    { key: 'petrol', en: 'Petrol', bn: 'পেট্রোল' },
  ],
};

const GROUPS = [BUDGETS, BODIES, FUELS];

function bodyGroup(bodyType?: string): BodyKey {
  const body = (bodyType ?? '').toLowerCase();
  if (body.includes('mpv') || body.includes('van')) return 'mpv';
  if (body.includes('suv') || body.includes('crossover')) return 'suv';
  if (body.includes('sedan') || body.includes('saloon')) return 'sedan';
  return 'any';
}

function matchesBudget(price: number, key: BudgetKey): boolean {
  if (key === 'any') return true;
  if (key === 'under30') return price < 3_000_000;
  if (key === '30to50') return price >= 3_000_000 && price < 5_000_000;
  return price >= 5_000_000;
}

function matchesFuel(features: string[] | undefined, key: FuelKey): boolean {
  if (key === 'any') return true;
  const hybrid = (features ?? []).join(' ').toLowerCase().includes('hybrid');
  return key === 'hybrid' ? hybrid : !hybrid;
}

export function CarMatcher({ language }: Props) {
  const bn = language === 'bn';
  const [budget, setBudget] = useState<BudgetKey>('any');
  const [body, setBody] = useState<BodyKey>('any');
  const [fuel, setFuel] = useState<FuelKey>('any');

  const state: Record<string, string> = { budget, body, fuel };
  const setters: Record<string, (value: string) => void> = {
    budget: (value) => setBudget(value as BudgetKey),
    body: (value) => setBody(value as BodyKey),
    fuel: (value) => setFuel(value as FuelKey),
  };

  const matches = useMemo(
    () =>
      carSlides
        .filter(
          (car) =>
            matchesBudget(car.price, budget) &&
            (body === 'any' || bodyGroup(car.bodyType) === body) &&
            matchesFuel(car.features, fuel)
        )
        .sort((a, b) => a.price - b.price),
    [budget, body, fuel]
  );

  const isFiltered = budget !== 'any' || body !== 'any' || fuel !== 'any';
  const reset = () => {
    setBudget('any');
    setBody('any');
    setFuel('any');
  };

  const count = matches.length;

  return (
    <section
      className="bg-card py-20 sm:py-28"
      aria-labelledby="car-matcher-heading"
    >
      <div className="container">
        <ScrollReveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <SectionEyebrow>{bn ? '০১ / ম্যাচার' : '01 / Matcher'}</SectionEyebrow>
              <h2
                id="car-matcher-heading"
                className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground"
              >
                {bn ? 'তিনটি প্রশ্নে গাড়ি খুঁজুন।' : 'Find a car in three answers.'}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {bn
                ? 'বাজেট, বডি ও ফুয়েল বেছে নিন। আপনার সাথে মানানসই গাড়িগুলো সাথে সাথেই দেখুন।'
                : 'Set a budget, a body style and a fuel type. The collection narrows as you choose, so you only look at cars that fit.'}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-px border border-border bg-border lg:grid-cols-[0.9fr_1.1fr]">
          <div className="min-w-0 bg-background p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                {bn ? 'ফিল্টার' : 'Filters'}
              </p>
              {isFiltered && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/80 dark:text-brand-red-light dark:hover:text-brand-red-light/80"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {bn ? 'রিসেট' : 'Reset'}
                </button>
              )}
            </div>

            <div className="mt-6 space-y-7">
              {GROUPS.map((group) => (
                <fieldset key={group.id}>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                    {bn ? group.label.bn : group.label.en}
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.options.map((option) => {
                      const active = state[group.id] === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setters[group.id](option.key)}
                          className={
                            active
                              ? 'inline-flex h-9 items-center border border-primary bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors'
                              : 'inline-flex h-9 items-center border border-border px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-foreground/40 hover:bg-muted'
                          }
                        >
                          {bn ? option.bn : option.en}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <p className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
              {bn
                ? 'এটি বর্তমান কিউরেটেড সংগ্রহের একটি নির্দেশিকা। চূড়ান্ত স্টক শোরুমে নিশ্চিত করুন।'
                : 'This is a guide to the current curated collection. Confirm final stock with the showroom.'}
            </p>
          </div>

          <div className="min-w-0 bg-background p-6 sm:p-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  {bn ? 'মানানসই গাড়ি' : 'Matches'}
                </p>
                <p
                  className="mt-2 font-display text-[clamp(3rem,6vw,4.75rem)] font-bold leading-none tracking-[-0.06em] text-foreground"
                  aria-hidden="true"
                >
                  {bn
                    ? String(count).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
                    : String(count).padStart(2, '0')}
                </p>
              </div>
              <p className="max-w-[10rem] pb-2 text-right text-xs leading-relaxed text-muted-foreground">
                {bn ? 'টি গাড়ি আপনার পছন্দের সাথে মিলেছে' : 'vehicles match your choices'}
              </p>
            </div>

            <p className="sr-only" aria-live="polite">
              {bn ? `${count}টি গাড়ি মানানসই` : `${count} matching vehicles`}
            </p>

            {count === 0 ? (
              <div className="mt-8 border border-dashed border-border px-6 py-10 text-center">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {bn
                    ? 'এই কম্বিনেশনে এখন কোনো গাড়ি নেই। একটি ফিল্টার কমিয়ে দেখুন।'
                    : 'No cars match this combination right now. Try removing one filter.'}
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 inline-flex items-center gap-2 border-b border-primary pb-1 text-sm font-semibold text-primary dark:text-brand-red-light"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {bn ? 'সব ফিল্টার মুছুন' : 'Clear all filters'}
                </button>
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {matches.slice(0, 4).map((car) => {
                  const label = `${car.title}${car.subtitle ? ` · ${car.subtitle}` : ''}`;
                  return (
                    <li key={car.id}>
                      <Link
                        to={`/vehicle/${car.id}`}
                        className="group flex items-center gap-4 py-4 transition-colors hover:bg-muted/60"
                      >
                        <span className="relative h-14 w-20 shrink-0 overflow-hidden border border-border bg-muted">
                          <img
                            src={encodeURI(car.image)}
                            alt={car.title}
                            loading="lazy"
                            decoding="async"
                            width={160}
                            height={112}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {label}
                          </span>
                          <span className="mt-1 block truncate text-xs text-muted-foreground">
                            {car.year} · {car.bodyType} · {car.features?.[0]}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-semibold text-foreground">
                            {formatPrice(car.price, language)}
                          </span>
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary dark:text-brand-red-light">
                            {bn ? 'দেখুন' : 'View'}
                            <ArrowUpRight
                              className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to="/inventory"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary dark:hover:text-brand-red-light"
              >
                {bn ? 'সব গাড়ি ইনভেন্টরিতে' : 'See the full inventory'}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <span className="text-xs text-muted-foreground">
                {isFiltered
                  ? bn
                    ? 'ফিল্টার প্রয়োগ করা আছে'
                    : 'Filters applied'
                  : bn
                    ? 'সব গাড়ি দেখানো হচ্ছে'
                    : 'Showing all cars'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CarMatcher;
