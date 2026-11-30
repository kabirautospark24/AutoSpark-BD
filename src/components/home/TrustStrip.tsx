import { Link } from 'react-router-dom';
import { ArrowUpRight, FileCheck2, MapPin, Ship, Wrench } from 'lucide-react';
import type { Language } from '../../types';

type Props = {
  language: Language;
};

const ITEMS = [
  {
    icon: MapPin,
    to: '/contact',
    en: { title: 'Rajshahi showroom', detail: 'Station Road, Boalia' },
    bn: { title: 'রাজশাহী শোরুম', detail: 'স্টেশন রোড, বোয়ালিয়া' },
  },
  {
    icon: Wrench,
    to: '/services',
    en: { title: 'Service center', detail: 'Meherchandi, Rajshahi' },
    bn: { title: 'সার্ভিস সেন্টার', detail: 'মেহেরচণ্ডী, রাজশাহী' },
  },
  {
    icon: Ship,
    to: '/japan-import',
    en: { title: 'Japan sourcing', detail: 'Auction sheet + JAAI' },
    bn: { title: 'জাপান সোর্সিং', detail: 'অকশন শিট + JAAI' },
  },
  {
    icon: FileCheck2,
    to: '/japan-import',
    en: { title: 'Documentation', detail: 'Import & registration support' },
    bn: { title: 'ডকুমেন্টেশন', detail: 'আমদানি ও রেজিস্ট্রেশন সহায়তা' },
  },
] as const;

/**
 * Trust strip directly under the hero.
 * Four factual proof points, each linking to the page where it is explained.
 */
export function TrustStrip({ language }: Props) {
  const bn = language === 'bn';

  return (
    <section
      className="border-y border-border bg-background"
      aria-label={bn ? 'অটোস্পার্কের সুবিধাসমূহ' : 'Why buy from AutoSpark'}
    >
      <div className="container">
        <ul className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const copy = bn ? item.bn : item.en;
            return (
              <li key={copy.title} className="bg-background">
                <Link
                  to={item.to}
                  className="group flex h-full items-start gap-3 px-4 py-5 transition-colors duration-200 hover:bg-card sm:px-5 sm:py-6"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border text-primary transition-colors duration-200 group-hover:border-primary/40">
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
                        {copy.title}
                      </span>
                      <ArrowUpRight
                        className="h-3 w-3 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      {copy.detail}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
