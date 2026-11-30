import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock3, FileText, Ship } from 'lucide-react';
import type { Language } from '../../types';
import { ScrollReveal } from '../motion';
import { SectionEyebrow } from './SectionEyebrow';

type Props = {
  language: Language;
};

type Bi = { en: string; bn: string };

type Step = {
  id: string;
  num: string;
  numBn: string;
  title: Bi;
  duration: Bi;
  summary: Bi;
  points: Bi[];
  deliverable: Bi;
};

const STEPS: Step[] = [
  {
    id: 'select',
    num: '01',
    numBn: '০১',
    title: { en: 'Select & inspect', bn: 'নির্বাচন ও পরিদর্শন' },
    duration: { en: '1–2 weeks', bn: '১–২ সপ্তাহ' },
    summary: {
      en: 'We shortlist cars that fit your budget and use, then read the auction sheet and inspection grade before anything is bid on.',
      bn: 'আপনার বাজেট ও ব্যবহারের সাথে মানানসই গাড়ি বাছাই করি, তারপর বিডের আগে অকশন শিট ও ইন্সপেকশন গ্রেড যাচাই করি।',
    },
    points: [
      { en: 'Auction sheet and condition grade reviewed', bn: 'অকশন শিট ও কন্ডিশন গ্রেড যাচাই' },
      { en: 'JAAI / JEVIC inspection where available', bn: 'যেখানে পাওয়া যায় JAAI / JEVIC ইন্সপেকশন' },
      { en: 'Mileage, accident history and photos checked', bn: 'মাইলেজ, দুর্ঘটনার ইতিহাস ও ছবি যাচাই' },
    ],
    deliverable: { en: 'Inspection summary and landed-cost estimate', bn: 'ইন্সপেকশন সারাংশ ও আনুমানিক ল্যান্ডেড কস্ট' },
  },
  {
    id: 'purchase',
    num: '02',
    numBn: '০২',
    title: { en: 'Purchase & documents', bn: 'ক্রয় ও ডকুমেন্ট' },
    duration: { en: '3–5 days', bn: '৩–৫ দিন' },
    summary: {
      en: 'Once you approve the car, the bid is placed and the export paperwork is prepared in Japan.',
      bn: 'আপনি গাড়িটি অনুমোদন করলে বিড দেওয়া হয় এবং জাপানে এক্সপোর্ট ডকুমেন্ট তৈরি হয়।',
    },
    points: [
      { en: 'Bid placed within the agreed ceiling', bn: 'নির্ধারিত সীমার মধ্যে বিড' },
      { en: 'Invoice and export certificate issued', bn: 'ইনভয়েস ও এক্সপোর্ট সার্টিফিকেট ইস্যু' },
      { en: 'Shipping instructions confirmed', bn: 'শিপিং নির্দেশনা নিশ্চিত' },
    ],
    deliverable: { en: 'Purchase invoice and export certificate', bn: 'ক্রয় ইনভয়েস ও এক্সপোর্ট সার্টিফিকেট' },
  },
  {
    id: 'shipping',
    num: '03',
    numBn: '০৩',
    title: { en: 'Shipping', bn: 'শিপিং' },
    duration: { en: '3–5 weeks', bn: '৩–৫ সপ্তাহ' },
    summary: {
      en: 'The car travels by RoRo vessel from Japan to Chattogram. You receive the vessel details and an arrival window.',
      bn: 'গাড়িটি জাপান থেকে চট্টগ্রাম পর্যন্ত RoRo জাহাজে আসে। জাহাজের তথ্য ও আগমনের সম্ভাব্য সময় জানানো হয়।',
    },
    points: [
      { en: 'RoRo booking and bill of lading', bn: 'RoRo বুকিং ও বিল অফ লেডিং' },
      { en: 'Vessel name and tracking shared', bn: 'জাহাজের নাম ও ট্র্যাকিং জানানো' },
      { en: 'Arrival notice before port clearance', bn: 'পোর্ট ক্লিয়ারেন্সের আগে আগমন বিজ্ঞপ্তি' },
    ],
    deliverable: { en: 'Bill of lading and arrival notice', bn: 'বিল অফ লেডিং ও আগমন বিজ্ঞপ্তি' },
  },
  {
    id: 'customs',
    num: '04',
    numBn: '০৪',
    title: { en: 'Customs & duty', bn: 'কাস্টমস ও শুল্ক' },
    duration: { en: '4–7 working days', bn: '৪–৭ কর্মদিবস' },
    summary: {
      en: 'A clearing agent files the assessment. Duty depends on engine capacity, year and HS code, so the final figure is confirmed at this stage.',
      bn: 'ক্লিয়ারিং এজেন্ট অ্যাসেসমেন্ট ফাইল করে। শুল্ক ইঞ্জিন ক্ষমতা, বছর ও HS কোডের উপর নির্ভর করে, তাই চূড়ান্ত অঙ্ক এই ধাপে নিশ্চিত হয়।',
    },
    points: [
      { en: 'Duty and tax assessment', bn: 'শুল্ক ও কর নির্ধারণ' },
      { en: 'Port and clearing charges', bn: 'পোর্ট ও ক্লিয়ারিং খরচ' },
      { en: 'Vehicle released from port', bn: 'পোর্ট থেকে গাড়ি ছাড়' },
    ],
    deliverable: { en: 'Duty-paid release and cost breakdown', bn: 'শুল্ক পরিশোধিত রিলিজ ও খরচের বিবরণ' },
  },
  {
    id: 'registration',
    num: '05',
    numBn: '০৫',
    title: { en: 'Register & hand over', bn: 'রেজিস্ট্রেশন ও হস্তান্তর' },
    duration: { en: '1–2 weeks', bn: '১–২ সপ্তাহ' },
    summary: {
      en: 'BRTA registration, number plate and a final check are completed before the car is handed over in Rajshahi.',
      bn: 'রাজশাহীতে গাড়ি হস্তান্তরের আগে BRTA রেজিস্ট্রেশন, নম্বর প্লেট ও চূড়ান্ত পরীক্ষা সম্পন্ন হয়।',
    },
    points: [
      { en: 'BRTA registration and number plate', bn: 'BRTA রেজিস্ট্রেশন ও নম্বর প্লেট' },
      { en: 'Final mechanical and cosmetic check', bn: 'চূড়ান্ত যান্ত্রিক ও কসমেটিক পরীক্ষা' },
      { en: 'Handover with documents', bn: 'ডকুমেন্টসহ হস্তান্তর' },
    ],
    deliverable: { en: 'Registered vehicle and complete document set', bn: 'রেজিস্টার্ড গাড়ি ও সম্পূর্ণ ডকুমেন্ট' },
  },
];

export function ImportJourney({ language }: Props) {
  const bn = language === 'bn';
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const step = STEPS[active];

  const select = (index: number) => {
    const next = (index + STEPS.length) % STEPS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      select(index + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      select(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      select(STEPS.length - 1);
    }
  };

  return (
    <section className="bg-card py-20 sm:py-28" aria-labelledby="import-heading">
      <div className="container">
        <ScrollReveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <SectionEyebrow>{bn ? '০৫ / আমদানি' : '05 / Import'}</SectionEyebrow>
              <h2
                id="import-heading"
                className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground"
              >
                {bn ? 'জাপান থেকে রাজশাহী পর্যন্ত।' : 'From Japan to Rajshahi.'}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {bn
                ? 'আমদানির প্রতিটি ধাপ আগে থেকেই জানুন। সাধারণত দরজায় পৌঁছাতে ৬–১০ সপ্তাহ লাগে, শিপিং ও কাস্টমসের সময়ের উপর নির্ভর করে।'
                : 'See every step before you commit. A typical import takes six to ten weeks door to door, depending on shipping and customs.'}
            </p>
          </div>
        </ScrollReveal>

        <div
          role="tablist"
          aria-label={bn ? 'আমদানি প্রক্রিয়ার ধাপ' : 'Import process steps'}
          className="mt-12 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-5"
        >
          {STEPS.map((item, index) => {
            const selected = index === active;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`import-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`import-panel-${item.id}`}
                aria-label={`${bn ? item.numBn : item.num}. ${bn ? item.title.bn : item.title.en}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`group relative flex min-h-[110px] flex-col justify-between border-t-2 bg-background p-4 text-left transition-colors sm:min-h-[132px] sm:p-5 ${
                  selected ? 'border-primary' : 'border-transparent hover:bg-muted/60'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold tracking-[0.22em] ${
                    selected
                      ? 'text-primary dark:text-brand-red-light'
                      : 'text-muted-foreground'
                  }`}
                >
                  {bn ? item.numBn : item.num}
                </span>
                <span
                  className={`mt-4 text-sm font-semibold leading-snug tracking-tight ${
                    selected ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {bn ? item.title.bn : item.title.en}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`import-panel-${step.id}`}
          aria-labelledby={`import-tab-${step.id}`}
          className="border border-t-0 border-border bg-background"
        >
          <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12 lg:p-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                {bn ? `ধাপ ${step.numBn}` : `Step ${step.num}`}
              </p>
              <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-3xl">
                {bn ? step.title.bn : step.title.en}
              </h3>
              <p className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                {bn ? 'সময়কাল' : 'Duration'}
              </p>
              <p className="mt-2 font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-bold leading-none tracking-[-0.04em] text-foreground">
                {bn ? step.duration.bn : step.duration.en}
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                {bn ? step.summary.bn : step.summary.en}
              </p>
              <Link
                to="/japan-import"
                className="group mt-7 inline-flex items-center gap-2 border-b border-primary pb-1.5 text-sm font-semibold text-primary dark:border-brand-red-light dark:text-brand-red-light"
              >
                {bn ? 'আমদানি সম্পর্কে বিস্তারিত' : 'Explore Japan import'}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-[1.3fr_0.7fr]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  {bn ? 'এই ধাপে' : 'At this stage'}
                </p>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {step.points.map((point) => (
                    <li key={point.en} className="flex items-start gap-3 py-3">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-brand-red-light"
                        aria-hidden="true"
                      />
                      <span className="text-sm leading-relaxed text-foreground">
                        {bn ? point.bn : point.en}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-5">
                <div className="border border-border bg-card p-4">
                  <p className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {bn ? 'আপনি পাবেন' : 'You receive'}
                  </p>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-foreground">
                    {bn ? step.deliverable.bn : step.deliverable.en}
                  </p>
                </div>
                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <Ship className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {bn
                    ? 'সময়সূচি জাহাজ ও কাস্টমসের উপর নির্ভরশীল।'
                    : 'Timelines depend on vessel schedules and customs.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4 sm:px-8 lg:px-10">
            <p className="text-xs text-muted-foreground">
              {bn ? 'শুরু থেকে শেষ পর্যন্ত সাধারণত ৬–১০ সপ্তাহ' : 'Typical end-to-end: 6–10 weeks'}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => select(active - 1)}
                disabled={active === 0}
                className="inline-flex h-9 items-center border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                {bn ? 'আগের' : 'Previous'}
              </button>
              <button
                type="button"
                onClick={() => select(active + 1)}
                disabled={active === STEPS.length - 1}
                className="inline-flex h-9 items-center border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                {bn ? 'পরের' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ImportJourney;
