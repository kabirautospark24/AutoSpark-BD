import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Fingerprint,
  Info,
  Languages,
  Loader2,
  Lock,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Language } from '../types';
import PageHead from '../components/PageHead';
import {
  formatAuctionPrice,
  formatJpy,
  formatMileage,
  gradeTone,
  reportPath,
  type AuctionDecodeOnlySuccess,
  type AuctionFailureCode,
  type AuctionReportPreview,
  type AuctionSearchResponse,
  type AuctionSearchSuccess,
} from '../lib/auction';
import { decodedVehicleName, JP_SHEET_DECODER_URL, type DecodedVehicle } from '../lib/decoder';
import { getAuctionCopy, type AuctionCopy } from './auction/auctionContent';

const DEFAULT_REPORT_PRICE_BDT = 800;
const CHASSIS_PATTERN = /^[A-Z0-9-]{4,25}$/;
const WHATSAPP_NUMBER = '8801760401605';

type SearchState =
  | { status: 'idle' }
  | { status: 'searching'; chassis: string }
  | { status: 'found'; data: AuctionSearchSuccess }
  | { status: 'decoded'; data: AuctionDecodeOnlySuccess }
  | { status: 'failure'; code: AuctionFailureCode; chassis: string; message: string };

function normalizeChassis(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

function isValidChassis(value: string): boolean {
  return CHASSIS_PATTERN.test(value) && value.replace(/-/g, '').length >= 4;
}

function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/* ------------------------------------------------------------------ *
 * Hero + search
 * ------------------------------------------------------------------ */

type SearchPanelProps = {
  copy: AuctionCopy;
  language: Language;
  chassis: string;
  searching: boolean;
  onChange: (value: string) => void;
  onSearch: () => void;
  onSample: (value: string) => void;
};

function SearchPanel({
  copy,
  language,
  chassis,
  searching,
  onChange,
  onSearch,
  onSample,
}: SearchPanelProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
      className="border border-white/15 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-7"
      noValidate
    >
      <label
        htmlFor="auction-chassis"
        className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-white/60 sm:text-[11px]"
      >
        {copy.hero.searchLabel}
      </label>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id="auction-chassis"
          name="chassis"
          type="text"
          value={chassis}
          onChange={(event) => onChange(normalizeChassis(event.target.value))}
          placeholder={copy.hero.searchPlaceholder}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          inputMode="text"
          maxLength={25}
          disabled={searching}
          aria-describedby="auction-chassis-help"
          aria-busy={searching}
          className="h-14 min-w-0 flex-1 border border-white/20 bg-black/50 px-4 font-mono text-lg uppercase tracking-[0.14em] text-white placeholder:text-white/25 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={searching || !chassis.trim()}
          className="inline-flex h-14 shrink-0 items-center justify-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {searching ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4" aria-hidden="true" />
          )}
          {searching ? copy.hero.searching : copy.hero.searchCta}
        </button>
      </div>

      <p id="auction-chassis-help" className="mt-3 text-xs leading-relaxed text-white/45">
        {copy.hero.helper}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
          {copy.hero.samplesLabel}
        </span>
        {copy.hero.samples.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => onSample(sample)}
            disabled={searching}
            className="border border-white/15 px-2.5 py-1 font-mono text-[11px] tracking-[0.08em] text-white/65 transition-colors hover:border-white/40 hover:text-white disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="sr-only" aria-live="polite">
        {searching ? copy.hero.searching : ''}
      </div>

      <p className="mt-5 border-t border-white/10 pt-4 text-[10px] leading-relaxed text-white/35">
        {language === 'bn'
          ? 'সার্চের জন্য কোনো চার্জ নেই। সম্পূর্ণ রিপোর্ট আনলক করার সময়ই পেমেন্ট।'
          : 'No charge to check whether a record exists. You only pay to unlock the full report.'}
      </p>
    </form>
  );
}

function TrustList({ copy }: { copy: AuctionCopy }) {
  return (
    <ul className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
      {copy.hero.trust.map((item, index) => (
        <li key={item.title} className="bg-black/40 p-4">
          <div className="flex items-center gap-2 text-primary">
            {index === 0 ? (
              <Languages className="h-4 w-4" aria-hidden="true" />
            ) : index === 1 ? (
              <Wrench className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              {item.title}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/55">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ *
 * Result
 * ------------------------------------------------------------------ */

function gradeClasses(grade: string): string {
  const tone = gradeTone(grade);
  if (tone === 'strong') return 'text-emerald-400';
  if (tone === 'good') return 'text-primary';
  if (tone === 'average') return 'text-amber-400';
  return 'text-white/70';
}

function PreviewSummary({
  preview,
  copy,
  language,
}: {
  preview: AuctionReportPreview;
  copy: AuctionCopy;
  language: Language;
}) {
  const startPriceLabel = language === 'bn' ? 'শুরুর দাম (JPY)' : 'Start price (JPY)';
  const finalPriceLabel = language === 'bn' ? 'চূড়ান্ত দাম (JPY)' : 'Final price (JPY)';
  const resultLabel = language === 'bn' ? 'নিলাম ফলাফল' : 'Auction result';
  const photoLabel = language === 'bn' ? 'শিট ছবি' : 'Sheet photos';
  const cells: Array<{ label: string; value: string }> = [
    { label: copy.results.labels.chassis, value: preview.chassis },
    {
      label: copy.results.labels.vehicle,
      value: [preview.manufacturer, preview.model].filter(Boolean).join(' '),
    },
    { label: copy.results.labels.year, value: preview.year },
    {
      label: copy.results.labels.mileage,
      value: preview.mileageKm > 0 ? formatMileage(preview.mileageKm, language) : '',
    },
    { label: copy.results.labels.auction, value: preview.auctionHouse },
    { label: copy.results.labels.lot, value: preview.lotNumber },
    { label: copy.results.labels.date, value: preview.auctionDate },
    { label: copy.results.labels.color, value: preview.color },
    { label: copy.results.labels.engine, value: preview.engine },
    { label: copy.results.labels.transmission, value: preview.transmission },
    { label: copy.results.labels.body, value: preview.bodyType },
    { label: resultLabel, value: preview.result || '' },
    {
      label: startPriceLabel,
      value:
        preview.startPriceJpy !== null && preview.startPriceJpy !== undefined
          ? `${formatJpy(preview.startPriceJpy, language)}`
          : '',
    },
    {
      label: finalPriceLabel,
      value:
        preview.finalPriceJpy !== null && preview.finalPriceJpy !== undefined
          ? `${formatJpy(preview.finalPriceJpy, language)}`
          : '',
    },
    {
      label: photoLabel,
      value:
        preview.photoCount && preview.photoCount > 0
          ? language === 'bn'
            ? `${preview.photoCount}টি ছবি`
            : `${preview.photoCount} photos`
          : '',
    },
  ].filter((cell) => cell.value);

  return (
    <dl className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
      {cells.map((cell) => (
        <div key={cell.label} className="bg-background px-4 py-3.5">
          <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
            {cell.label}
          </dt>
          <dd className="mt-1 text-sm font-medium text-white">{cell.value}</dd>
        </div>
      ))}
    </dl>
  );
}

type DecoderLabels = AuctionCopy['results']['decoder']['labels'];

function decoderFacts(
  decoded: DecodedVehicle,
  labels: DecoderLabels
): Array<{ label: string; value: string }> {
  const plant = [decoded.plantCity, decoded.plantCountry].filter(Boolean).join(', ');
  const facts = [
    { label: labels.make, value: decoded.make || decoded.wmiMake },
    { label: labels.model, value: decoded.model },
    { label: labels.year, value: decoded.year },
    { label: labels.years, value: decoded.years },
    { label: labels.chassisCode, value: decoded.chassisCode },
    { label: labels.serial, value: decoded.serial },
    { label: labels.series, value: decoded.series },
    { label: labels.trim, value: decoded.trim },
    { label: labels.generation, value: decoded.generation },
    { label: labels.body, value: decoded.body },
    { label: labels.doors, value: decoded.doors },
    { label: labels.engine, value: decoded.engine },
    { label: labels.fuel, value: decoded.fuel },
    { label: labels.transmission, value: decoded.transmission },
    { label: labels.drive, value: decoded.drive },
    { label: labels.plant, value: plant },
    { label: labels.wmi, value: decoded.wmi },
    { label: labels.wmiCountry, value: decoded.wmiCountry },
    { label: labels.cylinders, value: decoded.cylinders },
    { label: labels.horsepower, value: decoded.horsepower || decoded.power },
  ];
  return facts.filter((fact) => fact.value.trim().length > 0);
}

function DecodedVehicleCard({ decoded, copy }: { decoded: DecodedVehicle; copy: AuctionCopy }) {
  const decoderCopy = copy.results.decoder;
  const facts = decoderFacts(decoded, decoderCopy.labels);
  const badge =
    decoded.type === 'vin'
      ? decoderCopy.vinBadge
      : decoded.type === 'jdm_chassis'
        ? decoderCopy.jdmBadge
        : '';

  return (
    <section
      aria-labelledby="decoded-vehicle-title"
      className="border border-white/15 bg-white/[0.04]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-7">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-primary">
          <Fingerprint className="h-4 w-4" aria-hidden="true" />
          {decoderCopy.eyebrow}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {badge ? (
            <span className="border border-primary/40 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
              {badge}
            </span>
          ) : null}
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
            {decoded.input}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <h2
          id="decoded-vehicle-title"
          className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          {decodedVehicleName(decoded)}
        </h2>

        <dl className="mt-5 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-background px-4 py-3.5">
              <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
                {fact.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-white">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-white/45">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {decoderCopy.caveat}
        </p>
        <p className="mt-2 pl-5 text-[10px] leading-relaxed text-white/30">
          {decoderCopy.attributionPrefix}{' '}
          <a
            href={JP_SHEET_DECODER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-white/30 underline-offset-2 hover:text-white/60"
          >
            {decoderCopy.attributionLink}
          </a>
          .
        </p>
      </div>
    </section>
  );
}

function DecodedOnlyResult({
  data,
  copy,
  onRetry,
  onFocusSearch,
}: {
  data: AuctionDecodeOnlySuccess;
  copy: AuctionCopy;
  onRetry: () => void;
  onFocusSearch: () => void;
}) {
  const unavailable = data.auctionStatus === 'unavailable';
  const title = unavailable ? copy.results.unavailableTitle : copy.results.decoder.noAuctionTitle;
  const body = unavailable
    ? copy.results.decoder.unavailableBody
    : copy.results.decoder.noAuctionBody;

  return (
    <div className="space-y-6">
      <DecodedVehicleCard decoded={data.decoded} copy={copy} />
      <div className="border border-white/15 bg-white/[0.04] p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 text-primary">
            <Info className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">{body}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-11 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {copy.results.retry}
              </button>
              <button
                type="button"
                onClick={onFocusSearch}
                className="inline-flex h-11 items-center justify-center gap-2 border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                {copy.results.notFoundCta}
              </button>
              <a
                href={whatsappLink(
                  `Hello, I decoded chassis ${data.decoded.input} but need a manual auction check.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {copy.results.manualCheck}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FoundResult({
  data,
  copy,
  language,
}: {
  data: AuctionSearchSuccess;
  copy: AuctionCopy;
  language: Language;
}) {
  const preview = data.preview;
  const price = data.priceBdt || DEFAULT_REPORT_PRICE_BDT;
  const unlocked = data.paid === true;

  return (
    <div className="space-y-5">
      {data.decoded ? <DecodedVehicleCard decoded={data.decoded} copy={copy} /> : null}
      <div className="border border-white/15 bg-white/[0.04]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-7">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-primary">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {copy.results.foundEyebrow}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {unlocked && (
              <span className="border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                {copy.results.paidBadge}
              </span>
            )}
            {data.sandbox && (
              <span className="border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-400">
                Demo data
              </span>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {[preview.manufacturer, preview.model].filter(Boolean).join(' ')}
                {preview.year ? <span className="text-white/45"> · {preview.year}</span> : null}
              </h2>
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-white/50">
                {preview.chassis}
                {preview.auctionHouse ? ` · ${preview.auctionHouse}` : ''}
              </p>
            </div>
            <div className="shrink-0 sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">
                {copy.results.labels.grade}
              </p>
              <p
                className={`font-display text-5xl font-bold leading-none ${gradeClasses(preview.score || preview.grade)}`}
              >
                {preview.score || preview.grade || '—'}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <PreviewSummary preview={preview} copy={copy} language={language} />
          </div>

          <div className="mt-5 border border-white/10 bg-black/30 px-4 py-3">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-white/45">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {data.sandbox ? copy.results.sandboxNote : copy.results.liveNote}
            </p>
            <p className="mt-2 pl-5 text-[10px] leading-relaxed text-white/30">
              Vehicle identity data enriched by{' '}
              <a
                href={JP_SHEET_DECODER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/30 underline-offset-2 hover:text-white/60"
              >
                JP Sheet Decoder
              </a>
              .
            </p>
          </div>

          <div className="mt-6 grid gap-px border border-white/10 bg-white/10 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="bg-background p-5 sm:p-6">
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-white">
                <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                {copy.results.lockedTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                {copy.results.lockedBody}
              </p>
              <ul className="mt-5 space-y-2.5">
                {copy.results.lockedRows.map((row) => (
                  <li key={row} className="flex items-start gap-2 text-sm text-white/70">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {row}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-6 bg-background p-5 sm:p-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                  {copy.results.priceLabel}
                </p>
                <p className="mt-2 font-display text-3xl font-bold text-white">
                  {formatAuctionPrice(price, language)}
                </p>
                <p className="mt-2 break-all font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
                  {copy.results.reportRefLabel}: {data.reportRef}
                </p>
              </div>
              <div className="space-y-3">
                <Link
                  to={reportPath(data.reportRef)}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  {unlocked ? copy.results.openCta : copy.results.unlockCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappLink(
                    'Hello, I found a chassis on the auction verification page and need help.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {copy.results.askSpecialist}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FailureResult({
  state,
  copy,
  onRetry,
  onFocusSearch,
}: {
  state: Extract<SearchState, { status: 'failure' }>;
  copy: AuctionCopy;
  onRetry: () => void;
  onFocusSearch: () => void;
}) {
  const map: Record<AuctionFailureCode, { title: string; body: string; icon: 'alert' | 'info' }> = {
    invalid: { title: copy.results.invalidTitle, body: copy.results.invalidBody, icon: 'info' },
    not_found: {
      title: copy.results.notFoundTitle,
      body: copy.results.notFoundBody,
      icon: 'info',
    },
    provider_unavailable: {
      title: copy.results.unavailableTitle,
      body: copy.results.unavailableBody,
      icon: 'alert',
    },
    rate_limited: {
      title: copy.results.unavailableTitle,
      body: state.message || copy.results.unavailableBody,
      icon: 'alert',
    },
    error: { title: copy.results.errorTitle, body: copy.results.errorBody, icon: 'alert' },
  };

  const content = map[state.code] ?? map.error;
  const Icon = content.icon === 'alert' ? AlertTriangle : Info;

  return (
    <div className="border border-white/15 bg-white/[0.04] p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
            {content.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">{content.body}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {copy.results.retry}
            </button>
            <button
              type="button"
              onClick={onFocusSearch}
              className="inline-flex h-11 items-center justify-center gap-2 border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {copy.results.notFoundCta}
            </button>
            <a
              href={whatsappLink(
                `Hello, I need a manual auction check for chassis ${state.chassis || ''}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {copy.results.manualCheck}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Content sections
 * ------------------------------------------------------------------ */

function SectionIntro({
  eyebrow,
  title,
  body,
  center = false,
}: {
  eyebrow: string;
  title: string;
  body: string;
  center?: boolean;
}) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p
        className={`mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary sm:text-[11px] ${
          center ? 'justify-center' : ''
        }`}
      >
        <span className="h-px w-8 bg-primary" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="font-display text-[clamp(1.9rem,4vw,2.9rem)] font-bold leading-[1.05] tracking-[-0.03em] text-foreground">
        {title}
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">{body}</p>
    </div>
  );
}

function FeatureGrid({ copy }: { copy: AuctionCopy }) {
  return (
    <section className="border-t border-border py-20 sm:py-28" aria-labelledby="auction-features">
      <div className="container">
        <div id="auction-features">
          <SectionIntro
            eyebrow={copy.features.eyebrow}
            title={copy.features.title}
            body={copy.features.body}
          />
        </div>
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {copy.features.items.map((item, index) => (
            <article key={item.title} className="bg-card p-6 sm:p-7">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks({ copy }: { copy: AuctionCopy }) {
  return (
    <section
      className="border-t border-border bg-muted/30 py-20 sm:py-28"
      aria-labelledby="auction-how"
    >
      <div className="container">
        <div id="auction-how">
          <SectionIntro eyebrow={copy.how.eyebrow} title={copy.how.title} body={copy.how.body} />
        </div>
        <ol className="mt-12 grid gap-px border border-border bg-border md:grid-cols-3">
          {copy.how.steps.map((step, index) => (
            <li key={step.title} className="bg-card p-6 sm:p-8">
              <p className="font-display text-5xl font-bold leading-none tracking-tight text-primary/20">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SampleSheet({ copy }: { copy: AuctionCopy }) {
  return (
    <section className="border-t border-border py-20 sm:py-28" aria-labelledby="auction-sample">
      <div className="container">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div id="auction-sample">
            <SectionIntro
              eyebrow={copy.sample.eyebrow}
              title={copy.sample.title}
              body={copy.sample.body}
            />
            <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {copy.sample.disclaimer}
            </p>
          </div>

          <div className="border border-border bg-black text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">
                {copy.sample.demoLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                JP Sheet
              </span>
            </div>

            <div className="grid grid-cols-[minmax(0,7rem)_1fr] gap-x-5 gap-y-3 px-5 py-5 sm:grid-cols-[minmax(0,8rem)_1fr]">
              {copy.sample.rows.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                    {row.label}
                  </dt>
                  <dd className="font-mono text-xs text-white/90">{row.value}</dd>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-px border-t border-white/10 bg-white/10">
              <div className="bg-background px-5 py-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                  {copy.sample.gradeLabel}
                </p>
                <p className="mt-1 font-display text-5xl font-bold leading-none text-primary">
                  4.5
                </p>
              </div>
              <div className="bg-background px-5 py-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                  {copy.sample.damageLabel}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {copy.sample.damageCodes.map((code) => (
                    <span
                      key={code}
                      className="border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-white/55">
              {copy.sample.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Coverage({ copy }: { copy: AuctionCopy }) {
  return (
    <section
      className="border-t border-border bg-muted/30 py-20 sm:py-28"
      aria-labelledby="auction-coverage"
    >
      <div className="container">
        <div id="auction-coverage">
          <SectionIntro
            eyebrow={copy.coverage.eyebrow}
            title={copy.coverage.title}
            body={copy.coverage.body}
          />
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {copy.coverage.makesLabel}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {copy.coverage.makes.map((make) => (
                <li
                  key={make}
                  className="border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  {make}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {copy.coverage.housesLabel}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {copy.coverage.houses.map((house) => (
                <li
                  key={house}
                  className="border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  {house}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 max-w-3xl border-l-2 border-primary pl-4 text-xs leading-relaxed text-muted-foreground">
          {copy.coverage.note}
        </p>
      </div>
    </section>
  );
}

function Pricing({
  copy,
  language,
  onFocusSearch,
}: {
  copy: AuctionCopy;
  language: Language;
  onFocusSearch: () => void;
}) {
  return (
    <section className="border-t border-border py-20 sm:py-28" aria-labelledby="auction-pricing">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <div id="auction-pricing">
            <SectionIntro
              eyebrow={copy.pricing.eyebrow}
              title={copy.pricing.title}
              body={copy.pricing.body}
            />
            <ul className="mt-8 space-y-3">
              {copy.pricing.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-border bg-card">
            <div className="border-b border-border px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {copy.pricing.eyebrow}
              </p>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold tracking-tight text-foreground">
                  {formatAuctionPrice(DEFAULT_REPORT_PRICE_BDT, language)}
                </span>
                <span className="text-xs text-muted-foreground">{copy.pricing.priceSuffix}</span>
              </p>
            </div>
            <div className="space-y-4 px-6 py-5">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <CreditCardIcon />
                {copy.pricing.paymentNote}
              </p>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {copy.pricing.deliveryNote}
              </p>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {copy.pricing.refundNote}
              </p>
            </div>
            <div className="border-t border-border px-6 py-5">
              <button
                type="button"
                onClick={onFocusSearch}
                className="inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {copy.pricing.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CreditCardIcon() {
  return (
    <span
      className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-primary"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4"
      >
        <rect x="2" y="5" width="20" height="14" rx="0" />
        <path d="M2 10h20" />
      </svg>
    </span>
  );
}

function Faq({ copy }: { copy: AuctionCopy }) {
  return (
    <section
      className="border-t border-border bg-muted/30 py-20 sm:py-28"
      aria-labelledby="auction-faq"
    >
      <div className="container">
        <div id="auction-faq">
          <SectionIntro eyebrow={copy.faq.eyebrow} title={copy.faq.title} body="" />
        </div>
        <div className="mt-10 max-w-3xl border-t border-border">
          {copy.faq.items.map((item) => (
            <details key={item.question} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-2xl pb-5 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ copy, onFocusSearch }: { copy: AuctionCopy; onFocusSearch: () => void }) {
  return (
    <section className="relative overflow-hidden border-t border-border bg-black py-20 text-white sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_20%_50%,rgba(214,0,28,0.16),transparent_65%)]"
      />
      <div className="container relative">
        <div className="max-w-3xl">
          <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary sm:text-[11px]">
            <span className="h-px w-8 bg-primary" aria-hidden="true" />
            {copy.hero.eyebrow}
          </p>
          <h2 className="font-display text-[clamp(2rem,5vw,3.8rem)] font-bold leading-[0.98] tracking-[-0.04em] text-white">
            {copy.cta.title}
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
            {copy.cta.body}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onFocusSearch}
              className="inline-flex h-12 items-center justify-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {copy.cta.button}
            </button>
            <a
              href={whatsappLink(
                'Hello, I would like to talk to your team about auction sheet verification.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 border border-white/20 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {copy.cta.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

export const AuctionVerificationPage = () => {
  const { language } = useLanguage();
  const copy = getAuctionCopy(language);
  const [chassis, setChassis] = useState('');
  const [state, setState] = useState<SearchState>({ status: 'idle' });
  const requestRef = useRef(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  const focusSearch = useCallback(() => {
    const input = document.getElementById('auction-chassis') as HTMLInputElement | null;
    input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => input?.focus(), 250);
  }, []);

  const runSearch = useCallback(
    async (rawValue: string) => {
      const value = normalizeChassis(rawValue);

      if (!isValidChassis(value)) {
        setState({
          status: 'failure',
          code: 'invalid',
          chassis: value,
          message: copy.results.invalidBody,
        });
        return;
      }

      const requestId = requestRef.current + 1;
      requestRef.current = requestId;
      setState({ status: 'searching', chassis: value });

      try {
        const response = await fetch('/api/auction/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chassisNumber: value }),
          credentials: 'same-origin',
        });

        let payload: AuctionSearchResponse | null = null;
        try {
          payload = (await response.json()) as AuctionSearchResponse;
        } catch {
          payload = null;
        }

        if (requestRef.current !== requestId) return;

        if (payload && payload.ok) {
          if (payload.found) {
            setState({ status: 'found', data: payload });
          } else {
            setState({ status: 'decoded', data: payload });
          }
          return;
        }

        if (payload && payload.ok === false) {
          setState({
            status: 'failure',
            code: payload.code,
            chassis: value,
            message: payload.message,
          });
          return;
        }

        setState({
          status: 'failure',
          code: 'error',
          chassis: value,
          message: copy.results.errorBody,
        });
      } catch {
        if (requestRef.current !== requestId) return;
        setState({
          status: 'failure',
          code: 'error',
          chassis: value,
          message: copy.results.errorBody,
        });
      }
    },
    [copy.results.errorBody, copy.results.invalidBody]
  );

  const handleSample = useCallback(
    (value: string) => {
      setChassis(value);
      void runSearch(value);
    },
    [runSearch]
  );

  const handleRetry = useCallback(() => {
    if (state.status === 'failure' && state.chassis) {
      void runSearch(state.chassis);
      return;
    }
    if (state.status === 'decoded') {
      void runSearch(state.data.decoded.input);
      return;
    }
    focusSearch();
  }, [focusSearch, runSearch, state]);

  useEffect(() => {
    if (state.status === 'found' || state.status === 'decoded' || state.status === 'failure') {
      const node = resultsRef.current;
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [state.status]);

  const searching = state.status === 'searching';

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <PageHead path="/auction-verification" />
      <section className="relative overflow-hidden border-b border-border bg-black text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_78%_18%,rgba(214,0,28,0.18),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px]"
        />

        <div className="container relative py-16 sm:py-24 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-start lg:gap-16">
            <div>
              <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/60 sm:text-[11px]">
                <span className="h-px w-9 bg-primary" aria-hidden="true" />
                {copy.hero.eyebrow}
              </p>
              <h1 className="font-display text-[clamp(2.5rem,6vw,4.8rem)] font-bold leading-[0.94] tracking-[-0.045em] text-white">
                {copy.hero.title}
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
                {copy.hero.subtitle}
              </p>
              <TrustList copy={copy} />
            </div>

            <div className="lg:pt-2">
              <SearchPanel
                copy={copy}
                language={language}
                chassis={chassis}
                searching={searching}
                onChange={setChassis}
                onSearch={() => void runSearch(chassis)}
                onSample={handleSample}
              />
            </div>
          </div>

          {state.status !== 'idle' && (
            <div
              ref={resultsRef}
              id="auction-result"
              className="scroll-mt-24 pt-12 sm:pt-16"
              role="region"
              aria-label={copy.results.resultsRegion}
            >
              {state.status === 'searching' ? (
                <div className="border border-white/15 bg-white/[0.04] p-6 sm:p-8">
                  <div className="flex items-center gap-3 text-white/60">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
                    <p className="text-sm">
                      {copy.hero.searching}
                      <span className="ml-1 font-mono uppercase tracking-[0.12em] text-white/40">
                        {state.chassis}
                      </span>
                    </p>
                  </div>
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {[0, 1, 2, 3, 4, 5].map((item) => (
                      <div key={item} className="h-10 animate-pulse bg-white/[0.06]" />
                    ))}
                  </div>
                </div>
              ) : state.status === 'found' ? (
                <FoundResult data={state.data} copy={copy} language={language} />
              ) : state.status === 'decoded' ? (
                <DecodedOnlyResult
                  data={state.data}
                  copy={copy}
                  onRetry={handleRetry}
                  onFocusSearch={focusSearch}
                />
              ) : (
                <FailureResult
                  state={state}
                  copy={copy}
                  onRetry={handleRetry}
                  onFocusSearch={focusSearch}
                />
              )}
            </div>
          )}
        </div>
      </section>

      <FeatureGrid copy={copy} />
      <HowItWorks copy={copy} />
      <SampleSheet copy={copy} />
      <Coverage copy={copy} />
      <Pricing copy={copy} language={language} onFocusSearch={focusSearch} />
      <Faq copy={copy} />
      <FinalCta copy={copy} onFocusSearch={focusSearch} />
    </div>
  );
};

export default AuctionVerificationPage;
