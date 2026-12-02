import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Language } from '../../types';
import { ScrollReveal } from '../motion';
import { SectionEyebrow } from './SectionEyebrow';

type Props = {
  language: Language;
  hours: string;
};

const FAQS = [
  {
    id: 'availability',
    q: { en: 'Are the cars shown here available in Rajshahi?', bn: 'এখানে দেখানো গাড়িগুলো কি রাজশাহীতে পাওয়া যায়?' },
    a: {
      en: 'The featured cars reflect the current curated collection. Availability can change, so call or message before travelling to confirm the exact car is still in the showroom.',
      bn: 'ফিচার্ড গাড়িগুলো বর্তমান কিউরেটেড সংগ্রহ থেকে দেখানো। স্টক বদলাতে পারে, তাই আসার আগে ফোন বা মেসেজ করে গাড়িটি শোরুমে আছে কিনা নিশ্চিত করুন।',
    },
  },
  {
    id: 'import',
    q: { en: 'Can you import a specific car from Japan?', bn: 'আপনারা কি জাপান থেকে নির্দিষ্ট গাড়ি আমদানি করতে পারেন?' },
    a: {
      en: 'Yes. We shortlist against your budget, review the auction sheet and inspection grade, then handle purchase, shipping, customs and BRTA registration. The import journey section above outlines each stage.',
      bn: 'হ্যাঁ। আপনার বাজেট অনুযায়ী গাড়ি বাছাই করি, অকশন শিট ও ইন্সপেকশন গ্রেড যাচাই করি, তারপর ক্রয়, শিপিং, কাস্টমস ও BRTA রেজিস্ট্রেশন সামলাই। উপরের আমদানি ধাপে বিস্তারিত আছে।',
    },
  },
  {
    id: 'price',
    q: { en: 'What does the listed price include?', bn: 'তালিকাভুক্ত দামে কী কী অন্তর্ভুক্ত?' },
    a: {
      en: 'Listed prices are for the showroom vehicle as described. Import duty, registration and any optional accessories are separate unless stated in writing. Ask for a written breakdown before you pay.',
      bn: 'তালিকাভুক্ত দাম শোরুমে থাকা গাড়ির জন্য, যেভাবে বর্ণনা করা হয়েছে। লিখিতভাবে উল্লেখ না থাকলে আমদানি শুল্ক, রেজিস্ট্রেশন ও ঐচ্ছিক এক্সেসরিজ আলাদা। পেমেন্টের আগে লিখিত খরচের বিবরণ চান।',
    },
  },
  {
    id: 'finance',
    q: { en: 'Do you arrange car financing?', bn: 'আপনারা কি গাড়ির ফাইন্যান্স ব্যবস্থা করেন?' },
    a: {
      en: 'We can introduce bank and leasing options and help you prepare the paperwork. Approval, interest rate, tenure and fees are decided by the lender. The calculator above is an estimate, not an offer.',
      bn: 'ব্যাংক ও লিজিং অপশনের সাথে পরিচয় করিয়ে দিতে এবং কাগজপত্র প্রস্তুত করতে সাহায্য করি। অনুমোদন, সুদের হার, মেয়াদ ও ফি নির্ধারণ করে ঋণদাতা। উপরের ক্যালকুলেটরটি আনুমানিক, কোনো অফার নয়।',
    },
  },
  {
    id: 'trade',
    q: { en: 'Can I sell or trade in my current car?', bn: 'আমি কি আমার বর্তমান গাড়ি বিক্রি বা এক্সচেঞ্জ করতে পারি?' },
    a: {
      en: 'Yes. Share the model, year, mileage and condition through the sell page. The team will review it and discuss valuation and handover directly with you.',
      bn: 'হ্যাঁ। সেল পেজে গাড়ির মডেল, বছর, মাইলেজ ও অবস্থা জানান। দলটি দেখে আপনার সাথে সরাসরি মূল্য ও হস্তান্তর নিয়ে আলোচনা করবে।',
    },
  },
  {
    id: 'service',
    q: { en: 'What happens after I buy the car?', bn: 'গাড়ি কেনার পরে কী সেবা পাব?' },
    a: {
      en: 'Maintenance goes to the Meherchandi service center, with master service, diagnostics, A/C, brakes and battery work. Genuine parts and consumables are available through the accessories catalogue.',
      bn: 'রক্ষণাবেক্ষণের জন্য মেহেরচণ্ডী সার্ভিস সেন্টার, যেখানে মাস্টার সার্ভিস, ডায়াগনস্টিকস, এসি, ব্রেক ও ব্যাটারি সেবা আছে। আসল পার্টস ও কনজিউমেবল এক্সেসরিজ ক্যাটালগে পাওয়া যায়।',
    },
  },
];

export function FaqSection({ language, hours }: Props) {
  const bn = language === 'bn';
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-card py-20 sm:py-28" aria-labelledby="faq-heading">
      <div className="container">
        <ScrollReveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <SectionEyebrow>{bn ? '১০ / প্রশ্ন' : '10 / FAQ'}</SectionEyebrow>
              <h2
                id="faq-heading"
                className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground"
              >
                {bn ? 'যা জানতে চান, স্পষ্ট করে।' : 'The questions worth asking.'}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {bn
                ? 'স্টক, দাম, ফাইন্যান্স, আমদানি ও সার্ভিস নিয়ে সাধারণ প্রশ্নের সোজা উত্তর।'
                : 'Straight answers on stock, pricing, finance, import and service. If yours is not here, the team is one call away.'}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:gap-12">
          <div className="min-w-0 border-t border-border">
            {FAQS.map((faq) => {
              const open = openId === faq.id;
              return (
                <div key={faq.id} className="border-b border-border">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : faq.id)}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${faq.id}`}
                      id={`faq-button-${faq.id}`}
                      className="group flex w-full items-start justify-between gap-6 py-5 text-left"
                    >
                      <span
                        className={`text-base font-semibold leading-snug tracking-tight transition-colors sm:text-lg ${
                          open
                            ? 'text-foreground'
                            : 'text-foreground/80 group-hover:text-foreground'
                        }`}
                      >
                        {bn ? faq.q.bn : faq.q.en}
                      </span>
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${
                          open
                            ? 'border-primary text-primary dark:border-brand-red-light dark:text-brand-red-light'
                            : 'border-border text-muted-foreground'
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-300 ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        key="content"
                        id={`faq-panel-${faq.id}`}
                        role="region"
                        aria-labelledby={`faq-button-${faq.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.26,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ overflow: 'hidden' }}
                      >
                        <p className="max-w-2xl pb-6 pr-10 text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {bn ? faq.a.bn : faq.a.en}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <aside className="h-fit min-w-0 bg-[#0a0a0a] p-6 text-gray-100 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-100">
              {bn ? 'এখনও প্রশ্ন আছে?' : 'Still have a question?'}
            </p>
            <p className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight">
              {bn ? 'সরাসরি দলের সাথে কথা বলুন।' : 'Talk to the people on the floor.'}
            </p>

            <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
              <a
                href="tel:+8801760401605"
                className="group flex items-start gap-3 text-sm text-gray-100 transition-colors hover:text-gray-100"
              >
                <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-gray-100">
                    {bn ? 'ফোন' : 'Phone'}
                  </span>
                  +880 1760-401605
                </span>
              </a>
              <a
                href="https://wa.me/8801760401605"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 text-sm text-gray-100 transition-colors hover:text-gray-100"
              >
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-gray-100">
                    WhatsApp
                  </span>
                  {bn ? 'মেসেজ করুন' : 'Message the showroom'}
                </span>
              </a>
              <div className="flex items-start gap-3 text-sm text-gray-100">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-gray-100">
                    {bn ? 'সময়' : 'Hours'}
                  </span>
                  {hours}
                </span>
              </div>
              <div className="flex items-start gap-3 text-sm text-gray-100">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-gray-100">
                    {bn ? 'শোরুম' : 'Showroom'}
                  </span>
                  Station Road, Boalia, Rajshahi
                </span>
              </div>
            </div>

            <Link
              to="/contact"
              className="group mt-6 inline-flex h-11 w-full items-center justify-center gap-2 bg-white px-4 text-sm font-semibold text-[#0a0a0a] transition-colors hover:bg-white/90"
            >
              {bn ? 'যোগাযোগের পাতা' : 'Contact page'}
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
