import {
  Award,
  Eye,
  Facebook,
  Instagram,
  Mail,
  Music2,
  Phone,
  Shield,
  Target,
  TrendingUp,
  Users,
  Youtube,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import PageHead from '../components/PageHead';
import TeamCard from '../components/about/TeamCard';
import { ScrollReveal } from '../components/motion';
import {
  EditorialCtaBand,
  EditorialHero,
  EditorialPrimaryLink,
  EditorialSecondaryLink,
  SectionHeading,
} from '../components/editorial/Primitives';

type Localized = { en: string; bn: string };

type TeamMember = {
  name: Localized;
  role: Localized;
  bio: Localized;
  image?: string;
  website?: string;
};

const SHOWROOM = {
  name: 'AutoSpark',
  address:
    'Station Road, Near Shuvo Petroleum, Sheroil, Ghoramara, Boalia Rajshahi, Rajshahi, Bangladesh, 6207',
  city: 'Rajshahi, Rajshahi Division, Bangladesh',
  website: 'autosparkbd.com',
  youtube: 'https://www.youtube.com/@autosparkbd1131',
  tiktok: 'https://www.tiktok.com/@auto_spark0',
  phone: '+880 1760-401605',
  email: 'autosparkbd@gmail.com',
  logo: `${import.meta.env.BASE_URL}logo/logoAS3.svg`,
};

const SERVICE_CENTER = {
  name: 'Auto Spark Service Center',
  address: 'Meherchandi, West Side of School Mor, Rajshahi, Rajshahi, Bangladesh, 6202',
  city: 'Rajshahi, Rajshahi Division, Bangladesh',
  website: 'autosparkbd.com',
  youtube: 'https://www.youtube.com/@autosparkbd1131',
  tiktok: 'http://www.tiktok.com/@easycareeasylife',
  phone: '+880 1321-233670',
  email: 'autosparkbd@gmail.com',
  logo: `${import.meta.env.BASE_URL}logo/logoassc.svg`,
};

const TEAM: TeamMember[] = [
  {
    name: { en: 'Farhan Kabir', bn: 'ফারহান কবির' },
    role: {
      en: 'Lead Engineer / Lead Developer',
      bn: 'প্রধান প্রকৌশলী / প্রধান ডেভেলপার',
    },
    bio: {
      en: 'Driving digital innovation and creating seamless experiences for our customers.',
      bn: 'ডিজিটাল উদ্ভাবন চালনা এবং গ্রাহকদের জন্য নিরবচ্ছিন্ন অভিজ্ঞতা তৈরি করছেন।',
    },
    image:
      'https://images.pexels.com/photos/34067041/pexels-photo-34067041.png?auto=compress&cs=tinysrgb&w=600&fm=webp',
    website: 'https://farhankabir.tech/',
  },
  {
    name: { en: 'Abu Hasan', bn: 'আবু হাসান' },
    role: { en: 'General Manager', bn: 'জেনারেল ম্যানেজার' },
    bio: {
      en: 'Leading our operations with strategic vision and excellence in customer service.',
      bn: 'কৌশলগত দৃষ্টিভঙ্গি এবং গ্রাহক সেবায় উৎকর্ষতার সাথে আমাদের কার্যক্রম পরিচালনা করছেন।',
    },
    image:
      'https://images.pexels.com/photos/36705238/pexels-photo-36705238.png?auto=compress&cs=tinysrgb&w=600&fm=webp',
  },
  {
    name: { en: 'SM Sohan', bn: 'এস এম সোহান' },
    role: { en: 'Senior Sales Executive', bn: 'সিনিয়র সেলস এক্সিকিউটিভ' },
    bio: {
      en: 'Helping customers find their perfect vehicle with personalized guidance.',
      bn: 'ব্যক্তিগত নির্দেশনার মাধ্যমে গ্রাহকদের তাদের নিখুঁত গাড়ি খুঁজে পেতে সাহায্য করছেন।',
    },
    image: 'https://images.pexels.com/photos/36965692/pexels-photo-36965692.png',
  },
  {
    name: { en: 'Amir Rahman', bn: 'আমির রহমান' },
    role: { en: 'Senior Technician', bn: 'সিনিয়র টেকনিশিয়ান' },
    bio: {
      en: 'Ensuring every vehicle meets our rigorous quality and safety standards.',
      bn: 'প্রতিটি গাড়ি আমাদের কঠোর মান এবং নিরাপত্তা মানদণ্ড পূরণ করছে তা নিশ্চিত করছেন।',
    },
    image: 'https://images.pexels.com/photos/36839140/pexels-photo-36839140.png',
  },
  {
    name: { en: 'Farzana Shurovi', bn: 'ফারজানা শুরভি' },
    role: { en: 'Sales Executive', bn: 'সেলস এক্সিকিউটিভ' },
    bio: {
      en: 'Delivering exceptional service and helping customers choose the right vehicle.',
      bn: 'উত্তম পরিষেবা প্রদান এবং গ্রাহকদের সঠিক গাড়ি বেছে নিতে সাহায্য করছেন।',
    },
    image: 'https://images.pexels.com/photos/36833099/pexels-photo-36833099.png',
  },
  {
    name: { en: 'Tanzila Jui', bn: 'তানজিলা জুই' },
    role: { en: 'Sales Executive', bn: 'সেলস এক্সিকিউটিভ' },
    bio: {
      en: 'Assisting buyers with a friendly approach and thorough product knowledge.',
      bn: 'বন্ধুত্বপূর্ণ পদ্ধতি এবং সম্যক পণ্য জ্ঞানের মাধ্যমে ক্রেতাদের সহায়তা করছেন।',
    },
    image: 'https://images.pexels.com/photos/36833100/pexels-photo-36833100.png',
  },
  {
    name: { en: 'Fahim Ruddro', bn: 'ফাহিম রুদ্র' },
    role: { en: 'Sales Executive', bn: 'সেলস এক্সিকিউটিভ' },
    bio: {
      en: 'Committed to matching customers with the perfect vehicle at the right price.',
      bn: 'গ্রাহকদের সঠিক দামে উপযুক্ত গাড়ি নির্বাচন করতে সহায়তা করছেন।',
    },
    image: 'https://images.pexels.com/photos/36833340/pexels-photo-36833340.png',
  },
  {
    name: { en: 'Mazfuz Ahmed Shuvo', bn: 'মাজফুজ আহমেদ শুভ' },
    role: { en: 'Accountant', bn: 'হিসাবরক্ষক' },
    bio: {
      en: 'Maintaining financial records and ensuring operational transparency.',
      bn: 'আর্থিক রেকর্ড বজায় রাখা এবং কার্যক্রমের স্বচ্ছতা নিশ্চিত করা।',
    },
    image: 'https://images.pexels.com/photos/36833339/pexels-photo-36833339.png',
  },
  {
    name: { en: 'Sanoar Rahman', bn: 'সানোয়ার রহমান' },
    role: { en: 'Engine Expert', bn: 'ইঞ্জিন এক্সপার্ট' },
    bio: {
      en: 'Specialist in engine diagnostics and performance tuning.',
      bn: 'ইঞ্জিন ডায়াগনস্টিক এবং পারফরম্যান্স টিউনিংয়ে বিশেষজ্ঞ।',
    },
    image: 'https://images.pexels.com/photos/36839138/pexels-photo-36839138.png',
  },
  {
    name: { en: 'Sakib Hasan', bn: 'সাকিব হাসান' },
    role: { en: 'Dent Expert', bn: 'ডেন্ট এক্সপার্ট' },
    bio: {
      en: 'Expert in paintless dent removal and bodywork repairs.',
      bn: 'পেইন্টলেস ডেন্ট রিমুভাল এবং বডিওয়ার্ক মেরামতে বিশেষজ্ঞ।',
    },
    image: 'https://images.pexels.com/photos/36839137/pexels-photo-36839137.png',
  },
  {
    name: { en: 'Forhad Hosen', bn: 'ফোরহাদ হোসেন' },
    role: { en: 'AC Electric', bn: 'এসি ইলেকট্রিক' },
    bio: {
      en: 'Handles AC electrical systems and cabin climate solutions.',
      bn: 'এসি ইলেকট্রিক্যাল সিস্টেম এবং কেবিন ক্লাইমেট সলিউশন দেখাশোনা করেন।',
    },
    image: 'https://images.pexels.com/photos/36839139/pexels-photo-36839139.png',
  },
  {
    name: { en: 'Shahin', bn: 'শাহিন' },
    role: { en: 'Dent Expert', bn: 'ডেন্ট এক্সপার্ট' },
    bio: {
      en: 'Specialist in dent repair and smooth body restoration.',
      bn: 'ডেন্ট রিপেয়ার এবং বডি রিস্টোরেশনে বিশেষজ্ঞ।',
    },
    image: '/emp/Shain.webp',
  },
  {
    name: { en: 'Sumon', bn: 'সুমন' },
    role: { en: 'Dent Expert', bn: 'ডেন্ট এক্সপার্ট' },
    bio: {
      en: 'Focused on precision dent correction and finish quality.',
      bn: 'নিখুঁত ডেন্ট কারেকশন এবং ফিনিশ কোয়ালিটিতে দক্ষ।',
    },
    image: '/emp/Sumon.webp',
  },
  {
    name: { en: 'Sakib', bn: 'সাকিব' },
    role: { en: 'Engine Expert', bn: 'ইঞ্জিন এক্সপার্ট' },
    bio: {
      en: 'Experienced in engine diagnostics, tuning, and performance checks.',
      bn: 'ইঞ্জিন ডায়াগনস্টিক, টিউনিং এবং পারফরম্যান্স চেকে অভিজ্ঞ।',
    },
    image: '/emp/Sakib.webp',
  },
  {
    name: { en: 'Koushik', bn: 'কৌশিক' },
    role: { en: 'Electric Expert', bn: 'ইলেকট্রিক এক্সপার্ট' },
    bio: {
      en: 'Handles electrical diagnostics, wiring, and system reliability.',
      bn: 'ইলেকট্রিক্যাল ডায়াগনস্টিক, ওয়্যারিং এবং সিস্টেম নির্ভরযোগ্যতায় দক্ষ।',
    },
    image: '/emp/Koushik.webp',
  },
];

const SOCIALS = [
  { label: 'Facebook', href: 'https://www.facebook.com/autosparkbd', icon: Facebook },
  { label: 'Instagram', href: 'https://www.instagram.com/autosparkbd', icon: Instagram },
  { label: 'YouTube', href: 'https://www.youtube.com/@autosparkbd1131', icon: Youtube },
  { label: 'TikTok', href: 'https://www.tiktok.com/@auto_spark0', icon: Music2 },
];

export const AboutPage = () => {
  const { language } = useLanguage();
  const t = (value: Localized) => (language === 'en' ? value.en : value.bn);

  const values = [
    {
      icon: Award,
      title: t({ en: 'Vehicle Checks', bn: 'গাড়ি যাচাই' }),
      description: t({
        en: 'We inspect vehicles and share available condition and history details before purchase',
        bn: 'কেনার আগে আমরা গাড়ি যাচাই করি এবং উপলব্ধ অবস্থা ও ইতিহাসের তথ্য শেয়ার করি',
      }),
    },
    {
      icon: Shield,
      title: t({ en: 'Trust & Transparency', bn: 'বিশ্বাস ও স্বচ্ছতা' }),
      description: t({
        en: 'Available vehicle history, clear pricing, and documented agreements',
        bn: 'উপলব্ধ গাড়ির ইতিহাস, স্বচ্ছ মূল্য এবং নথিভুক্ত চুক্তি',
      }),
    },
    {
      icon: Users,
      title: t({ en: 'Customer First', bn: 'গ্রাহক প্রথম' }),
      description: t({
        en: 'Support tailored to your questions and requirements',
        bn: 'আপনার প্রশ্ন ও চাহিদা অনুযায়ী সহায়তা',
      }),
    },
    {
      icon: TrendingUp,
      title: t({ en: 'Continuous Improvement', bn: 'ক্রমাগত উন্নতি' }),
      description: t({
        en: 'We review feedback and refine how we present and service vehicles',
        bn: 'আমরা মতামত পর্যালোচনা করি এবং গাড়ি উপস্থাপন ও সার্ভিসের পদ্ধতি উন্নত করি',
      }),
    },
  ];

  const locations = [
    { data: SHOWROOM, number: '01', tiktok: SHOWROOM.tiktok },
    { data: SERVICE_CENTER, number: '02', tiktok: SERVICE_CENTER.tiktok },
  ];

  return (
    <>
      <PageHead path="/about" />
      <div className="min-h-dvh bg-background text-foreground">
        <EditorialHero
          eyebrow={t({ en: '01 / About · Rajshahi', bn: '০১ / সম্পর্কে · রাজশাহী' })}
          title={
            language === 'en' ? (
              <>
                A showroom built
                <br />
                on clear information.
              </>
            ) : (
              <>
                স্বচ্ছ তথ্যের উপর
                <br />
                গড়ে ওঠা শোরুম।
              </>
            )
          }
          description={t({
            en: 'Auto Spark BD operates a showroom and a separate service center in Rajshahi. We help buyers review vehicle details and paperwork before purchase, and support them after delivery.',
            bn: 'অটো স্পার্ক বিডি রাজশাহীতে একটি শোরুম এবং পৃথক সার্ভিস সেন্টার পরিচালনা করে। আমরা ক্রেতাদের কেনার আগে গাড়ির বিবরণ ও কাগজপত্র দেখতে সাহায্য করি এবং ডেলিভারির পরে সহায়তা করি।',
          })}
          meta={t({ en: 'Showroom · Service · Rajshahi', bn: 'শোরুম · সার্ভিস · রাজশাহী' })}
        >
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <EditorialPrimaryLink to="/inventory">
              {t({ en: 'Browse inventory', bn: 'ইনভেন্টরি দেখুন' })}
            </EditorialPrimaryLink>
            <EditorialSecondaryLink to="/contact">
              {t({ en: 'Contact us', bn: 'যোগাযোগ করুন' })}
            </EditorialSecondaryLink>
          </div>
        </EditorialHero>

        <section className="border-b border-border bg-card py-20 sm:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={t({ en: '02 / Locations', bn: '০২ / অবস্থান' })}
              title={language === 'en' ? 'Two addresses. One team.' : 'দুই ঠিকানা। একটি দল।'}
            />
            <div className="mt-14 grid gap-px border border-border bg-border sm:grid-cols-2">
              {locations.map(({ data, number, tiktok }) => (
                <article key={data.name} className="bg-card p-8 sm:p-10">
                  <div className="flex items-start justify-between gap-6">
                    <img
                      src={data.logo}
                      alt={data.name}
                      className="h-12 w-auto object-contain"
                      loading="lazy"
                    />
                    <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-10 font-display text-3xl font-semibold tracking-tight text-foreground">
                    {data.name}
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {data.address}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {data.city}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm">
                    <a
                      href={`tel:${data.phone}`}
                      className="border-b border-border pb-1 text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      {data.phone}
                    </a>
                    <a
                      href={`mailto:${data.email}`}
                      className="border-b border-border pb-1 text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      {data.email}
                    </a>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {[...SOCIALS, { label: 'TikTok', href: tiktok, icon: Music2 }].map(
                      ({ label, href, icon: Icon }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${data.name} · ${label}`}
                          className="inline-flex h-9 w-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={t({ en: '03 / Our work', bn: '০৩ / আমাদের কাজ' })}
              title={
                language === 'en'
                  ? 'A considered way to buy and maintain.'
                  : 'কেনা ও যত্নের সুচিন্তিত পদ্ধতি।'
              }
              description={
                language === 'en'
                  ? 'Our focus is on clear information, careful inspection, and practical after-sales support for the vehicles we handle.'
                  : 'আমাদের ফোকাস হলো স্বচ্ছ তথ্য, যত্নশীল যাচাই এবং আমরা যে গাড়িগুলো পরিচালনা করি তার ব্যবহারিক বিক্রয়োত্তর সহায়তা।'
              }
            />
            <div className="mt-14 grid gap-px border border-border bg-border md:grid-cols-2">
              {[
                {
                  number: '01',
                  icon: Target,
                  title: t({ en: 'Our Mission', bn: 'আমাদের মিশন' }),
                  body: t({
                    en: 'To make vehicle information clear and accessible, and to support customers before and after purchase.',
                    bn: 'গাড়ির তথ্য স্বচ্ছ ও সুলভ করা এবং কেনার আগে ও পরে গ্রাহকদের সহায়তা করা।',
                  }),
                },
                {
                  number: '02',
                  icon: Eye,
                  title: t({ en: 'Our Vision', bn: 'আমাদের ভিশন' }),
                  body: t({
                    en: 'To build a dependable showroom and service experience in Rajshahi, guided by transparency and consistent support.',
                    bn: 'স্বচ্ছতা ও অব্যাহত সহায়তার ভিত্তিতে রাজশাহীতে একটি নির্ভরযোগ্য শোরুম ও সার্ভিস অভিজ্ঞতা গড়ে তোলা।',
                  }),
                },
              ].map(({ number, icon: Icon, title, body }) => (
                <article key={title} className="bg-background p-8 sm:p-10">
                  <div className="flex items-start justify-between">
                    <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-12 font-display text-3xl font-semibold tracking-tight text-foreground">
                    {title}
                  </h3>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-card py-20 sm:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={t({ en: '04 / Leadership', bn: '০৪ / নেতৃত্ব' })}
              title={t({
                en: 'The people accountable.',
                bn: 'যারা দায়িত্বশীল।',
              })}
            />
            <div className="mt-14 grid gap-px border border-border bg-border lg:grid-cols-[0.9fr_1.2fr_0.9fr]">
              <div className="flex min-h-[360px] flex-col justify-between bg-[#0a0a0a] p-8 text-white sm:p-10">
                <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/60">
                  {t({ en: 'Founder & CEO', bn: 'প্রতিষ্ঠাতা ও সিইও' })}
                </span>
                <div>
                  <p className="font-display text-[clamp(4rem,9vw,7rem)] font-bold leading-none tracking-[-0.08em] text-white">
                    ABM
                  </p>
                  <p className="mt-6 text-sm text-white/60">
                    {t({
                      en: 'Clear details. Direct answers. Support after handover.',
                      bn: 'স্পষ্ট তথ্য। সরাসরি উত্তর। হস্তান্তরের পর সহায়তা।',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center bg-card p-8 sm:p-10">
                <h3 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {t({
                    en: 'A. B. M. Raihanul Amin',
                    bn: 'এ. বি. এম. রায়হানুল আমিন',
                  })}
                </h3>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary dark:text-brand-red-light">
                  {t({
                    en: 'Founder, Managing Director & CEO',
                    bn: 'প্রতিষ্ঠাতা, ব্যবস্থাপনা পরিচালক ও সিইও',
                  })}
                </p>
                <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
                  <p>
                    {t({
                      en: 'A. B. M. Raihanul Amin leads Auto Spark BD with a focus on clear vehicle information and customer trust. Our showroom and service center in Rajshahi support buyers before and after purchase.',
                      bn: 'এ. বি. এম. রায়হানুল আমিন স্বচ্ছ গাড়ির তথ্য ও গ্রাহকের বিশ্বাসের উপর গুরুত্ব দিয়ে অটো স্পার্ক বিডির নেতৃত্ব দিচ্ছেন। রাজশাহীতে আমাদের শোরুম ও সার্ভিস সেন্টার কেনার আগে ও পরে ক্রেতাদের সহায়তা করে।',
                    })}
                  </p>
                  <p>
                    {t({
                      en: 'Our approach is to share available details, answer questions directly, and provide practical support after delivery.',
                      bn: 'আমাদের পদ্ধতি হলো উপলব্ধ তথ্য শেয়ার করা, সরাসরি প্রশ্নের উত্তর দেওয়া এবং ডেলিভারির পরে ব্যবহারিক সহায়তা করা।',
                    })}
                  </p>
                </div>
                <div className="mt-10 flex gap-2 border-t border-border pt-6">
                  {[
                    { label: 'YouTube', href: SHOWROOM.youtube, icon: Youtube },
                    { label: 'Phone', href: `tel:${SHOWROOM.phone}`, icon: Phone },
                    { label: 'Email', href: `mailto:${SHOWROOM.email}`, icon: Mail },
                  ].map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      aria-label={label}
                      className="inline-flex h-10 w-10 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="relative min-h-[360px] overflow-hidden bg-muted">
                <img
                  src="/maam/tony.webp"
                  alt={t({ en: 'Suriya Parvin Tony', bn: 'সুরাইয়া পারভীন টনি' })}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-x-0 bottom-0 bg-black/75 p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/70">
                    {t({ en: 'Co-Founder', bn: 'সহ-প্রতিষ্ঠাতা' })}
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
                    {t({ en: 'Suriya Parvin Tony', bn: 'সুরাইয়া পারভীন টনি' })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={t({ en: '05 / Standard', bn: '০৫ / মানদণ্ড' })}
              title={t({ en: 'What we stand for.', bn: 'আমরা কিসের পক্ষে দাঁড়াই।' })}
            />
            <div className="mt-14 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value, index) => (
                <ScrollReveal key={value.title} className="bg-background p-8" delay={index * 0.04}>
                  <div className="flex items-start justify-between">
                    <value.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-12 font-display text-xl font-semibold tracking-tight text-foreground">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-card py-20 sm:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={t({ en: '06 / Team', bn: '০৬ / দল' })}
              title={t({
                en: 'The people behind the work.',
                bn: 'কাজের পেছনের মানুষরা।',
              })}
              description={t({
                en: 'Sales, service, technical and support staff who handle the details from first enquiry to after-sales care.',
                bn: 'প্রথম যোগাযোগ থেকে বিক্রয়োত্তর যত্ন পর্যন্ত বিবরণ সামলানো বিক্রয়, সেবা, প্রযুক্তিগত ও সহায়তা কর্মী।',
              })}
            />
            <section className="pt-12 pb-8">
              <div className="container mx-auto px-6">
                <div className="flex flex-col lg:flex-row lg:items-end lg:space-x-6 space-y-8 lg:space-y-0">
                  {/* Section Heading */}
                  <div className="lg:w-1/2">
                    <SectionHeading
                      eyebrow={t({ en: '06 / Team', bn: '০৬ / দল' })}
                      title={t({
                        en: 'The people behind the work.',
                        bn: 'কাজের পেছের মানুষরা।',
                      })}
                      description={t({
                        en: 'Sales, service, technical and support staff who handle the details from first enquiry to after-sales care.',
                        bn: 'প্রথম যোগাযোগ থেকে বিক্রয়োত্তর যত্নuntil biblion সামলানো বিক্রয়, সেবা, প্রযুক্তিগত ও সহায়তা কর্মী।',
                      })}
                    />
                  </div>
                  {/* Enterprise Badge */}
                  <div className="lg:w-1/2 lg:pr-12 flex items-end">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-red/10 border border-brand-red/20 rounded-full text-sm">
                      <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse"></span>
                    </div>
                  </div>
                </div>

                {/* Premium Team Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
                  {TEAM.map((member, index) => (
                    <TeamCard
                      key={member.name.en}
                      person={{
                        name: t(member.name),
                        role: t(member.role),
                        title: member.role.en.toUpperCase(),
                        image: member.image,
                        bio: t(member.bio),
                        website: member.website,
                      }}
                      index={index}
                      language={language}
                      showroom={SHOWROOM}
                    />
                  ))}
                </div>
              </div>
            </section>
          </div>
        </section>

        <EditorialCtaBand
          eyebrow={t({ en: '07 / Next step', bn: '০৭ / পরবর্তী পদক্ষেপ' })}
          title={
            language === 'en' ? 'Find the car. Make the call.' : 'গাড়ি খুঁজুন। সিদ্ধান্ত নিন।'
          }
          description={t({
            en: 'Browse current stock or speak with the showroom directly.',
            bn: 'বর্তমান স্টক দেখুন বা সরাসরি শোরুমের সাথে কথা বলুন।',
          })}
          primary={{
            label: t({ en: 'Browse inventory', bn: 'ইনভেন্টরি দেখুন' }),
            to: '/inventory',
          }}
          secondary={{
            label: t({ en: 'Contact us', bn: 'যোগাযোগ করুন' }),
            to: '/contact',
          }}
        />
      </div>
    </>
  );
};

export default AboutPage;
