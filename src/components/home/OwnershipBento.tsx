import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Phone, Wrench } from 'lucide-react';
import type { Language } from '../../types';
import { ScrollReveal } from '../motion';
import { RotatingImage } from './RotatingImage';
import { SectionEyebrow } from './SectionEyebrow';

type Props = {
  language: Language;
  hours: string;
};

const PHONE = '+880 1760-401605';
const PHONE_HREF = 'tel:+8801760401605';

// Each pool reuses images already present in the product: delivery photos from the
// testimonials page on the left, and parts / accessories from the catalogue on the right.
const SERVICE_IMAGES: string[] = [
  'car-delivery/12.webp',
  ...Array.from({ length: 27 }, (_, index) => `car-delivery/${index + 1}.webp`).filter(
    (src) => src !== 'car-delivery/12.webp'
  ),
];

const PARTS_IMAGES: string[] = [
  'P2/FloorMat.webp',
  'P2/BrakePad.png',
  'NP/ToyotaMobilFilter.webp',
  'P2/BrakeFluid.webp',
  'P2/CVTFluidNS3.webp',
  'P2/4 Background Removed Medium.webp',
  'P2/sparkplug Background Removed.png',
  'P2/18 Background Removed Medium.webp',
];

const ACCESSORIES_IMAGES: string[] = [
  'P2/androidplayer Background Removed.png',
  'P2/FloorMat.webp',
  'P2/Wireless Car Charger Mount.webp',
  'P2/LeatherSeatCover.png',
  'P2/wirelesscarplay.webp',
  'P2/Nakamichi_4GB_64GB_Android_car_multimedia_screen Background Removed.webp',
  'NP/CarPerfume.webp',
  'P2/Car Air Purifier.webp',
  'NP/4G-Dashcam.webp',
  'NP/premiumCarCover.webp',
];

export function OwnershipBento({ language, hours }: Props) {
  const bn = language === 'bn';
  const [pausedCard, setPausedCard] = useState<string | null>(null);

  const pauseHandlers = (card: string) => ({
    onMouseEnter: () => setPausedCard(card),
    onMouseLeave: () => setPausedCard((current) => (current === card ? null : current)),
    onFocus: () => setPausedCard(card),
    onBlur: () => setPausedCard((current) => (current === card ? null : current)),
  });

  return (
    <section className="bg-card py-20 sm:py-28" aria-labelledby="ownership-heading">
      <div className="container">
        <ScrollReveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <SectionEyebrow>{bn ? '০৭ / মালিকানা' : '07 / Ownership'}</SectionEyebrow>
              <h2
                id="ownership-heading"
                className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground"
              >
                {bn ? 'গাড়ির পরে যা দরকার।' : 'Everything after the keys.'}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {bn
                ? 'সার্ভিস, আসল পার্টস, এক্সেসরিজ এবং পুরনো গাড়ি বিক্রি—একই দলের সাথে গাড়ির পুরো জীবনচক্র সামলান।'
                : 'Service, genuine parts, accessories and selling your current car—one team for the whole life of the vehicle.'}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[repeat(2,minmax(240px,1fr))_minmax(210px,auto)]">
          <Link
            to="/services"
            {...pauseHandlers('service')}
            className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden bg-[#0a0a0a] p-6 sm:col-span-2 sm:p-8 lg:col-span-3 lg:row-span-2"
          >
            <RotatingImage
              images={SERVICE_IMAGES}
              intervalMs={6000}
              startDelayMs={2400}
              paused={pausedCard === 'service'}
              wrapperClassName="absolute inset-0 overflow-hidden opacity-70"
              imgClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              width={640}
              height={480}
            />
            <span
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5"
              aria-hidden="true"
            />
            <span className="relative z-10">
              <span className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-gray-100">
                <Wrench className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="mt-5 block max-w-sm font-display text-2xl font-semibold leading-tight tracking-tight text-gray-100 sm:text-3xl">
                {bn
                  ? 'যে দল গাড়িটি চেনে, তারাই সার্ভিস দেয়।'
                  : 'Serviced by the team that knows the car.'}
              </span>
              <span className="mt-3 block max-w-md text-sm leading-relaxed text-gray-100">
                {bn
                  ? 'মেহেরচণ্ডী সার্ভিস সেন্টারে মাস্টার সার্ভিস, ডায়াগনস্টিকস, এসি, ব্রেক ও ব্যাটারি সেবা।'
                  : 'Master service, diagnostics, A/C, brakes and battery work at the Meherchandi service center.'}
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-100">
                {bn ? 'সার্ভিস দেখুন' : 'Explore service'}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </span>
          </Link>

          <Link
            to="/accessories"
            {...pauseHandlers('parts')}
            className="group flex min-h-[240px] items-stretch bg-background transition-colors hover:bg-muted/50 lg:col-span-3"
          >
            <span className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary dark:text-brand-red-light">
                  {bn ? 'আসল পার্টস' : 'Genuine parts'}
                </span>
                <span className="mt-3 block font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {bn ? 'ফিল্টার, ফ্লুইড ও কনজিউমেবল।' : 'Filters, fluids and consumables.'}
                </span>
                <span className="mt-3 block max-w-[26ch] text-sm leading-relaxed text-muted-foreground">
                  {bn
                    ? 'অয়েল, ব্রেক প্যাড, ফিল্টার ও ফ্লুইড—ডেইলি ড্রাইভিংয়ের জন্য প্রয়োজনীয় আসল অংশ।'
                    : 'Engine oil, brake pads, filters and fluids for everyday driving, kept in the accessories catalogue.'}
                </span>
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                {bn ? 'পার্টস দেখুন' : 'Shop parts'}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </span>
            <span className="relative hidden w-[38%] shrink-0 items-center justify-center overflow-hidden bg-[#f2f2f0] sm:flex">
              <RotatingImage
                images={PARTS_IMAGES}
                intervalMs={5200}
                startDelayMs={3800}
                paused={pausedCard === 'parts'}
                wrapperClassName="absolute inset-0"
                imgClassName="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                width={640}
                height={640}
              />
            </span>
          </Link>

          <Link
            to="/accessories"
            {...pauseHandlers('accessories')}
            className="group flex min-h-[240px] items-stretch bg-background transition-colors hover:bg-muted/50 lg:col-span-3"
          >
            <span className="relative hidden w-[38%] shrink-0 items-center justify-center overflow-hidden bg-[#f2f2f0] sm:flex">
              <RotatingImage
                images={ACCESSORIES_IMAGES}
                intervalMs={6800}
                startDelayMs={5600}
                paused={pausedCard === 'accessories'}
                wrapperClassName="absolute inset-0"
                imgClassName="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                width={520}
                height={520}
              />
            </span>
            <span className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary dark:text-brand-red-light">
                  {bn ? 'এক্সেসরিজ' : 'Accessories'}
                </span>
                <span className="mt-3 block font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {bn ? 'প্রতিদিনের গাড়ির জন্য।' : 'For the car you drive daily.'}
                </span>
                <span className="mt-3 block max-w-[26ch] text-sm leading-relaxed text-muted-foreground">
                  {bn
                    ? 'মাল্টিমিডিয়া, ফ্লোর ম্যাট, ওয়্যারলেস চার্জার ও কভার—প্রয়োজন অনুযায়ী বেছে নিন।'
                    : 'Multimedia, floor mats, wireless chargers and covers, chosen for how the car is actually used.'}
                </span>
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                {bn ? 'এক্সেসরিজ দেখুন' : 'Browse accessories'}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </span>
          </Link>

          <Link
            to="/sell"
            className="group flex min-h-[210px] flex-col justify-between bg-background p-6 transition-colors hover:bg-muted/50 sm:p-7 lg:col-span-3"
          >
            <span className="flex items-start justify-between gap-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                {bn ? 'বিক্রয় ও এক্সচেঞ্জ' : 'Sell or trade'}
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary dark:group-hover:text-brand-red-light"
                aria-hidden="true"
              />
            </span>
            <span>
              <span className="block font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {bn ? 'পুরনো গাড়ি দিয়ে নতুন শুরু।' : 'Put your current car toward the next one.'}
              </span>
              <span className="mt-2 block max-w-md text-sm leading-relaxed text-muted-foreground">
                {bn
                  ? 'গাড়ির বিবরণ, বছর ও অবস্থা জানান। হস্তান্তরের একটি সুবিধাজনক পথ নিয়ে আলোচনা করব।'
                  : 'Tell us the model, year and condition. We will discuss a handover that works for you.'}
              </span>
            </span>
          </Link>

          <div className="flex min-h-[210px] flex-col justify-between bg-[#0a0a0a] p-6 text-gray-100 sm:p-7 lg:col-span-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-100">
              {bn ? 'কথা বলুন' : 'Talk to the team'}
            </p>
            <div>
              <p className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                {bn ? 'কেনার পরেও প্রশ্ন থাকলে।' : 'Questions after the keys are yours.'}
              </p>
              <div className="mt-4 flex flex-col gap-2 text-sm">
                <a
                  href={PHONE_HREF}
                  className="inline-flex items-center gap-2 text-gray-100 transition-colors hover:text-gray-100"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {PHONE}
                </a>
                <p className="text-gray-100">{hours}</p>
              </div>
            </div>
            <Link
              to="/contact"
              className="group mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-100"
            >
              {bn ? 'যোগাযোগ করুন' : 'Contact the showroom'}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OwnershipBento;
