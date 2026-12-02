import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, Landmark } from 'lucide-react';
import { carSlides } from '../../data/carSlides';
import { calculateEMI, formatNumber, formatPrice } from '../../utils/format';
import type { Language } from '../../types';
import { ScrollReveal } from '../motion';
import { SectionEyebrow } from './SectionEyebrow';

type Props = {
  language: Language;
};

function Field({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground"
        >
          {label}
        </label>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="as-range mt-4 w-full"
      />
    </div>
  );
}

export function FinanceCalculator({ language }: Props) {
  const bn = language === 'bn';
  const [modelId, setModelId] = useState(carSlides[0].id);
  const [downPct, setDownPct] = useState(40);
  const [months, setMonths] = useState(60);
  const [rate, setRate] = useState(12.5);

  const car = carSlides.find((item) => item.id === modelId) ?? carSlides[0];

  const numbers = useMemo(() => {
    const downAmount = Math.round((car.price * downPct) / 100);
    const principal = Math.max(0, car.price - downAmount);
    const emi = principal > 0 ? calculateEMI(principal, rate, months / 12) : 0;
    const totalPayable = emi * months;
    const interest = Math.max(0, totalPayable - principal);
    const interestShare = totalPayable > 0 ? (interest / totalPayable) * 100 : 0;
    return { downAmount, principal, emi, totalPayable, interest, interestShare };
  }, [car.price, downPct, months, rate]);

  const lbl = {
    model: bn ? 'গাড়ি নির্বাচন করুন' : 'Choose a vehicle',
    down: bn ? `ডাউন পেমেন্ট · ${formatNumber(downPct, language)}%` : `Down payment · ${downPct}%`,
    tenure: bn
      ? `মেয়াদ · ${formatNumber(months, language)} মাস`
      : `Tenure · ${months} months`,
    rate: bn
      ? `সুদের হার · ${formatNumber(rate, language)}%`
      : `Indicative rate · ${rate}%`,
    emi: bn ? 'আনুমানিক মাসিক কিস্তি' : 'Estimated monthly payment',
    loan: bn ? 'ঋণের পরিমাণ' : 'Loan amount',
    downAmount: bn ? 'ডাউন পেমেন্ট' : 'Down payment',
    interest: bn ? 'মোট সুদ' : 'Total interest',
    total: bn ? 'মোট পরিশোধ (ঋণ)' : 'Total payable (loan)',
    principal: bn ? 'মূলধন' : 'Principal',
    contact: bn ? 'ফাইন্যান্স নিয়ে কথা বলুন' : 'Discuss financing',
    inventory: bn ? 'গাড়ি দেখুন' : 'Browse cars',
  };

  return (
    <section className="bg-card py-20 sm:py-28" aria-labelledby="finance-heading">
      <div className="container">
        <ScrollReveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <SectionEyebrow>{bn ? '০৩ / ফাইন্যান্স' : '03 / Finance'}</SectionEyebrow>
              <h2
                id="finance-heading"
                className="max-w-2xl font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground"
              >
                {bn ? 'কিস্তি নিজেই হিসাব করুন।' : 'Run the numbers yourself.'}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {bn
                ? 'গাড়ি, ডাউন পেমেন্ট ও মেয়াদ বেছে নিয়ে আনুমানিক মাসিক কিস্তি দেখুন। ব্যাংকের শর্ত অনুযায়ী চূড়ান্ত হিসাব বদলাতে পারে।'
                : 'Pick a car, move the down payment and tenure, and see an indicative monthly payment. Final terms depend on the bank or leasing partner.'}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 overflow-hidden border border-border lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0 bg-background p-6 sm:p-8">
            <label
              htmlFor="finance-model"
              className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground"
            >
              {lbl.model}
            </label>
            <select
              id="finance-model"
              value={modelId}
              onChange={(event) => setModelId(event.target.value)}
              className="mt-3 h-12 w-full border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors focus:border-primary focus:outline-none"
            >
              {carSlides.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} — {formatPrice(item.price, language)}
                </option>
              ))}
            </select>

            <div className="mt-7 space-y-7">
              <Field
                id="finance-down"
                label={lbl.down}
                value={downPct}
                min={10}
                max={70}
                step={5}
                onChange={setDownPct}
              />
              <Field
                id="finance-tenure"
                label={lbl.tenure}
                value={months}
                min={12}
                max={84}
                step={12}
                onChange={setMonths}
              />
              <Field
                id="finance-rate"
                label={lbl.rate}
                value={rate}
                min={9}
                max={16}
                step={0.5}
                onChange={setRate}
              />
            </div>

            <div className="mt-8 flex items-start gap-3 border-t border-border pt-5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                {bn
                  ? 'শুধুমাত্র নির্দেশনার জন্য। ব্যাংক বা লিজিং প্রতিষ্ঠানের অনুমোদন, সুদের হার ও ফি অনুযায়ী চূড়ান্ত কিস্তি পরিবর্তিত হতে পারে।'
                  : 'Indicative only. The final instalment can change with bank approval, rate, processing fees and insurance. Confirm the exact figure with the showroom.'}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between bg-[#0a0a0a] p-6 text-gray-100 sm:p-8">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-100">
                <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                {bn ? 'আনুমানিক হিসাব' : 'Indicative estimate'}
              </p>

              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-100">
                {lbl.emi}
              </p>
              <p className="mt-2 font-display text-[clamp(2.5rem,5vw,3.75rem)] font-bold leading-none tracking-[-0.05em]">
                {formatPrice(numbers.emi, language)}
              </p>
              <p className="mt-2 text-xs text-gray-100">
                {bn ? 'প্রতি মাসে' : 'per month'} · {formatNumber(months, language)}{' '}
                {bn ? 'মাস' : 'months'}
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-px bg-white/10">
                {[
                  { term: lbl.loan, value: formatPrice(numbers.principal, language) },
                  { term: lbl.downAmount, value: formatPrice(numbers.downAmount, language) },
                  { term: lbl.interest, value: formatPrice(numbers.interest, language) },
                  { term: lbl.total, value: formatPrice(numbers.totalPayable, language) },
                ].map((item) => (
                  <div key={item.term} className="bg-[#0a0a0a] p-4">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.18em] text-gray-100">
                      {item.term}
                    </dt>
                    <dd className="mt-2 text-sm font-semibold tracking-tight">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7">
                <div className="flex h-2 w-full overflow-hidden bg-white/10" aria-hidden="true">
                  <span
                    className="h-full bg-white/70 transition-[width] duration-300"
                    style={{ width: `${100 - numbers.interestShare}%` }}
                  />
                  <span
                    className="h-full bg-primary transition-[width] duration-300"
                    style={{ width: `${numbers.interestShare}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] uppercase tracking-[0.16em] text-gray-100">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-white/70" aria-hidden="true" />
                    {lbl.principal}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-primary" aria-hidden="true" />
                    {lbl.interest}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/contact"
                className="group inline-flex h-11 flex-1 items-center justify-center gap-2 bg-white px-4 text-sm font-semibold text-[#0a0a0a] transition-colors hover:bg-white/90"
              >
                {lbl.contact}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/inventory"
                className="inline-flex h-11 flex-1 items-center justify-center border border-white/25 px-4 text-sm font-semibold text-gray-100 transition-colors hover:bg-white/10"
              >
                {lbl.inventory}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinanceCalculator;
