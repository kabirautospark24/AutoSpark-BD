import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  GitCompareArrows,
  Search,
  Ship,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { openSparkPilot } from '../../sparkai/components/openSparkPilot';
import type { Language } from '../../types';
import { ScrollReveal } from '../motion';

type Props = {
  language: Language;
};

const PROMPTS = [
  {
    icon: Search,
    en: 'Find a hybrid SUV under ৳50 lakh for a family of five in Rajshahi.',
    bn: 'রাজশাহীতে পাঁচজনের পরিবারের জন্য ৳৫০ লাখের নিচে হাইব্রিড এসইউভি খুঁজুন।',
    tag: { en: 'Shortlist', bn: 'শর্টলিস্ট' },
  },
  {
    icon: GitCompareArrows,
    en: 'Compare the Toyota Harrier and Corolla Cross Z on price, fuel and size.',
    bn: 'দাম, ফুয়েল ও আকারে টয়োটা হ্যারিয়ার ও করোলা ক্রস জেড তুলনা করুন।',
    tag: { en: 'Compare', bn: 'তুলনা' },
  },
  {
    icon: Ship,
    en: 'Estimate the full Japan import cost for a 2023 Premio, including duty and registration.',
    bn: '২০২৩ প্রেমিও আমদানির সম্পূর্ণ খরচ, শুল্ক ও রেজিস্ট্রেশনসহ আনুমানিক হিসাব করুন।',
    tag: { en: 'Import', bn: 'আমদানি' },
  },
  {
    icon: Wrench,
    en: 'Book a master service for a Toyota Premio at the Meherchandi center.',
    bn: 'মেহেরচণ্ডী সেন্টারে টয়োটা প্রেমিওর মাস্টার সার্ভিস বুক করুন।',
    tag: { en: 'Service', bn: 'সার্ভিস' },
  },
] as const;

export function SparkPilotSpotlight({ language }: Props) {
  const bn = language === 'bn';

  return (
    <section
      className="relative overflow-hidden bg-[#050505] py-20 text-gray-100 sm:py-28"
      aria-labelledby="sparkpilot-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 30% 30%, black, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 30% 30%, black, transparent 75%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 top-1/3 h-[420px] w-[420px] rounded-full bg-primary/15 blur-[120px]"
        aria-hidden="true"
      />

      <div className="container relative">
        <ScrollReveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-red-light sm:text-[11px]">
                <span className="h-px w-8 bg-brand-red-light" aria-hidden="true" />
                {bn ? '০৯ / স্পার্কপাইলট' : '09 / SparkPilot'}
              </p>
              <h2
                id="sparkpilot-heading"
                className="max-w-2xl font-display text-[clamp(2.2rem,4.4vw,4rem)] font-bold leading-[0.98] tracking-[-0.05em] text-gray-100"
              >
                {bn ? 'গাড়ি বেছে নেওয়ার নতুন উপায়।' : 'A faster way to ask the showroom.'}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-gray-100">
              {bn
                ? 'স্পার্কপাইলট এই সাইটের ভেতরেই কাজ করে—স্টক, দাম, আমদানি বা সার্ভিস নিয়ে সহজ ভাষায় জিজ্ঞেস করুন। নিচের একটি প্রশ্ন বেছে নিলেই কথোপকথন শুরু হবে।'
                : 'SparkPilot works inside this site. Ask about stock, pricing, import costs or service in plain language. Pick a starter below and the conversation opens with it.'}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:gap-8">
          <ScrollReveal delay={0.05}>
            <div className="overflow-hidden border border-white/10 bg-white/[0.02]">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-brand-red-light" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-gray-100">
                    sparkpilot / showroom console
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gray-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  {bn ? 'সক্রিয়' : 'live'}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-gray-100">
                  <Sparkles className="h-3.5 w-3.5 text-brand-red-light" aria-hidden="true" />
                  {bn ? 'একটি প্রশ্ন দিয়ে শুরু করুন' : 'Start with one of these'}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-px bg-white/10 sm:grid-cols-2">
                  {PROMPTS.map((prompt) => {
                    const Icon = prompt.icon;
                    const text = bn ? prompt.bn : prompt.en;
                    return (
                      <button
                        key={prompt.en}
                        type="button"
                        onClick={() => openSparkPilot(text)}
                        className="group flex min-h-[150px] flex-col justify-between bg-[#050505] p-4 text-left transition-colors hover:bg-white/[0.05] sm:p-5"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="flex h-8 w-8 items-center justify-center border border-white/15 text-brand-red-light">
                            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-gray-100">
                            {bn ? prompt.tag.bn : prompt.tag.en}
                          </span>
                        </span>
                        <span className="mt-4 flex items-end justify-between gap-4">
                          <span className="text-sm leading-relaxed text-gray-100 transition-colors group-hover:text-gray-100">
                            {text}
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-gray-100 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-red-light"
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 font-mono text-[10px] leading-relaxed text-gray-100">
                  {bn
                    ? '// প্রতিটি প্রশ্ন স্পার্কপাইলটে পাঠানো হবে এবং সেখানেই উত্তর দেওয়া হবে।'
                    : '// Each prompt opens SparkPilot with the question already written.'}
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="flex h-full flex-col justify-between border border-white/10 bg-white/[0.02] p-6 sm:p-7">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gray-100">
                  {bn ? 'যা করতে পারে' : 'What it handles'}
                </p>
                <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
                  {[
                    { en: 'Stock and specification questions', bn: 'স্টক ও স্পেসিফিকেশন' },
                    { en: 'Indicative pricing and finance', bn: 'আনুমানিক দাম ও ফাইন্যান্স' },
                    { en: 'Japan import cost guidance', bn: 'জাপান আমদানির খরচ' },
                    { en: 'Service booking direction', bn: 'সার্ভিস বুকিং' },
                  ].map((item) => (
                    <li key={item.en} className="flex items-center gap-3 py-3">
                      <span className="h-1 w-1 bg-brand-red-light" aria-hidden="true" />
                      <span className="text-sm text-gray-100">{bn ? item.bn : item.en}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-col gap-3">
                <Link
                  to="/sparkpilot"
                  className="group inline-flex h-11 items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {bn ? 'সম্পূর্ণ স্পার্কপাইলট খুলুন' : 'Open full SparkPilot'}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openSparkPilot(
                      bn
                        ? 'আমি অটো স্পার্ক থেকে গাড়ি কিনতে চাই।'
                        : 'I would like help choosing a car from AutoSpark.'
                    )
                  }
                  className="inline-flex h-11 items-center justify-center border border-white/20 px-4 text-sm font-semibold text-gray-100 transition-colors hover:bg-white/10"
                >
                  {bn ? 'এখানেই জিজ্ঞেস করুন' : 'Ask without leaving'}
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default SparkPilotSpotlight;
