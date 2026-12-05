import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clipboard,
  ClipboardCheck,
  Info,
  Loader2,
  Lock,
  MessageCircle,
  Printer,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import PageHead from '../components/PageHead';
import { useLanguage } from '../contexts/LanguageContext';
import type { Language } from '../types';
import {
  AUCTION_REPORT_RETURN_KEY,
  formatAuctionPrice,
  formatJpy,
  formatMileage,
  gradeTone,
  reportPath,
  type AuctionInspectionStatus,
  type AuctionPurchaseResponse,
  type AuctionReportPreview,
  type AuctionReportSuccess,
} from '../lib/auction';
import { getAuctionReportCopy, type AuctionReportCopy } from './auction/auctionReportContent';

const BD_PHONE = /^01[3-9]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WHATSAPP_NUMBER = '8801760401605';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; data: AuctionReportSuccess }
  | { status: 'error'; code: string; message: string };

type FetchResult =
  { ok: true; data: AuctionReportSuccess } | { ok: false; code: string; message: string };

async function fetchReport(reportRef: string): Promise<FetchResult> {
  try {
    const response = await fetch(`/api/auction/report?ref=${encodeURIComponent(reportRef)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    const record =
      payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
    if (record && record.ok === true) {
      return { ok: true, data: payload as AuctionReportSuccess };
    }

    return {
      ok: false,
      code: typeof record?.code === 'string' ? record.code : 'error',
      message: typeof record?.message === 'string' ? record.message : '',
    };
  } catch {
    return { ok: false, code: 'error', message: '' };
  }
}

function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function gradeTextClass(grade: string): string {
  const tone = gradeTone(grade);
  if (tone === 'strong') return 'text-emerald-600 dark:text-emerald-400';
  if (tone === 'good') return 'text-primary';
  if (tone === 'average') return 'text-amber-600 dark:text-amber-400';
  return 'text-foreground';
}

function previewCells(
  preview: AuctionReportPreview,
  labels: AuctionReportCopy['summary']['labels'],
  language: Language
): Array<{ label: string; value: string }> {
  return [
    { label: labels.chassis, value: preview.chassis },
    {
      label: labels.vehicle,
      value: [preview.manufacturer, preview.model].filter(Boolean).join(' '),
    },
    { label: labels.year, value: preview.year },
    {
      label: labels.mileage,
      value: preview.mileageKm > 0 ? formatMileage(preview.mileageKm, language) : '',
    },
    { label: labels.auction, value: preview.auctionHouse },
    { label: labels.lot, value: preview.lotNumber },
    { label: labels.date, value: preview.auctionDate },
    { label: labels.color, value: preview.color },
    { label: labels.engine, value: preview.engine },
    { label: labels.transmission, value: preview.transmission },
    { label: labels.body, value: preview.bodyType },
    { label: labels.result, value: preview.result ?? '' },
    {
      label: labels.startPrice,
      value:
        preview.startPriceJpy !== null && preview.startPriceJpy !== undefined
          ? formatJpy(preview.startPriceJpy, language)
          : '',
    },
    {
      label: labels.finalPrice,
      value:
        preview.finalPriceJpy !== null && preview.finalPriceJpy !== undefined
          ? formatJpy(preview.finalPriceJpy, language)
          : '',
    },
    {
      label: labels.photos,
      value:
        preview.photoCount && preview.photoCount > 0 ? String(preview.photoCount) : '',
    },
  ].filter((cell) => cell.value);
}

function SummaryGrid({
  preview,
  copy,
  language,
}: {
  preview: AuctionReportPreview;
  copy: AuctionReportCopy;
  language: Language;
}) {
  const cells = previewCells(preview, copy.summary.labels, language);

  return (
    <section aria-labelledby="report-summary" className="border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
        <h2
          id="report-summary"
          className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
        >
          {copy.summary.title}
        </h2>
        {preview.sandbox && (
          <span className="border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
            {copy.header.demoBadge}
          </span>
        )}
      </div>
      <dl className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
        {cells.map((cell) => (
          <div key={cell.label} className="bg-card px-4 py-3.5">
            <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {cell.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{cell.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function GradeCard({
  label,
  value,
  hint,
  tone = 'grade',
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: 'grade' | 'verified' | 'unverified';
}) {
  const valueClass =
    tone === 'verified'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'unverified'
        ? 'text-amber-600 dark:text-amber-400'
        : gradeTextClass(value);

  return (
    <div className="bg-card p-5 sm:p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      <p className={`mt-2 font-display text-4xl font-bold leading-none ${valueClass}`}>
        {value || '—'}
      </p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <h2
      id={id}
      className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
    >
      {children}
    </h2>
  );
}

function PurchaseForm({
  reportRef,
  copy,
  onUnlocked,
}: {
  reportRef: string;
  copy: AuctionReportCopy;
  onUnlocked: () => void;
}) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedName = name.trim();
    const trimmedMobile = mobile.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 3) {
      setError(copy.unpaid.invalidName);
      return;
    }
    if (!BD_PHONE.test(trimmedMobile)) {
      setError(copy.unpaid.invalidMobile);
      return;
    }
    if (trimmedEmail && !EMAIL.test(trimmedEmail)) {
      setError(copy.unpaid.invalidEmail);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auction/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          reportRef,
          customer_name: trimmedName,
          mobile: trimmedMobile,
          email: trimmedEmail,
        }),
      });

      let payload: AuctionPurchaseResponse | null = null;
      try {
        payload = (await response.json()) as AuctionPurchaseResponse;
      } catch {
        payload = null;
      }

      if (payload && payload.ok) {
        if (payload.alreadyPaid) {
          setNotice(copy.unpaid.alreadyPaid);
          onUnlocked();
          return;
        }
        if (payload.gatewayUrl && payload.tranId) {
          try {
            sessionStorage.setItem(
              AUCTION_REPORT_RETURN_KEY,
              JSON.stringify({ reportRef, tranId: payload.tranId })
            );
          } catch {
            /* sessionStorage may be unavailable; the success page falls back to the generic flow */
          }
          window.location.assign(payload.gatewayUrl);
          return;
        }
        setError(copy.unpaid.errorFallback);
      } else if (payload && payload.ok === false) {
        setError(payload.message || copy.unpaid.errorFallback);
      } else {
        setError(copy.unpaid.errorFallback);
      }
    } catch {
      setError(copy.unpaid.errorFallback);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      <div>
        <label
          htmlFor="report-name"
          className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
        >
          {copy.unpaid.nameLabel}
        </label>
        <input
          id="report-name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={copy.unpaid.namePlaceholder}
          maxLength={100}
          required
          disabled={submitting}
          className="mt-2 h-12 w-full border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
        />
      </div>

      <div>
        <label
          htmlFor="report-mobile"
          className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
        >
          {copy.unpaid.mobileLabel}
        </label>
        <input
          id="report-mobile"
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          placeholder={copy.unpaid.mobilePlaceholder}
          maxLength={11}
          required
          disabled={submitting}
          aria-describedby="report-mobile-help"
          className="mt-2 h-12 w-full border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
        />
        <p id="report-mobile-help" className="mt-1.5 text-[11px] text-muted-foreground">
          01XXXXXXXXX
        </p>
      </div>

      <div>
        <label
          htmlFor="report-email"
          className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
        >
          {copy.unpaid.emailLabel}
        </label>
        <input
          id="report-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={copy.unpaid.emailPlaceholder}
          maxLength={120}
          disabled={submitting}
          aria-describedby="report-email-help"
          className="mt-2 h-12 w-full border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
        />
        <p id="report-email-help" className="mt-1.5 text-[11px] text-muted-foreground">
          {copy.unpaid.emailHelp}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-destructive"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="border border-primary/40 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-foreground"
        >
          {notice}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Lock className="h-4 w-4" aria-hidden="true" />
        )}
        {submitting ? copy.unpaid.submitting : copy.unpaid.submit}
      </button>

      <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        {copy.unpaid.secureNote}
      </p>
    </form>
  );
}

function LockedPanel({
  data,
  copy,
  language,
  onUnlocked,
}: {
  data: AuctionReportSuccess;
  copy: AuctionReportCopy;
  language: Language;
  onUnlocked: () => void;
}) {
  return (
    <section className="grid gap-px border border-border bg-border lg:grid-cols-[1.05fr_0.95fr]">
      <div className="bg-card p-6 sm:p-8">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
          <Lock className="h-4 w-4" aria-hidden="true" />
          {copy.unpaid.eyebrow}
        </p>
        <h2 className="mt-4 font-display text-[clamp(1.7rem,3.4vw,2.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-foreground">
          {copy.unpaid.title}
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {copy.unpaid.body}
        </p>

        <h3 className="mt-8 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          {copy.unpaid.includesTitle}
        </h3>
        <ul className="mt-4 space-y-3">
          {copy.unpaid.includes.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        {data.sandbox && (
          <p className="mt-7 flex items-start gap-2 border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {copy.unpaid.sandboxNote}
          </p>
        )}
      </div>

      <div className="bg-card p-6 sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          {copy.unpaid.priceLabel}
        </p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-5xl font-bold tracking-tight text-foreground">
            {formatAuctionPrice(data.priceBdt, language)}
          </span>
          <span className="text-xs text-muted-foreground">{copy.unpaid.priceSuffix}</span>
        </p>

        <div className="mt-6 border-t border-border pt-6">
          <h3 className="font-display text-xl font-semibold text-foreground">
            {copy.unpaid.formTitle}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {copy.unpaid.formBody}
          </p>
          <PurchaseForm reportRef={data.reportRef} copy={copy} onUnlocked={onUnlocked} />
        </div>

        <p className="mt-5 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
          {copy.unpaid.refundNote}
        </p>
      </div>
    </section>
  );
}

const STATUS_STYLES: Record<AuctionInspectionStatus, string> = {
  pass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  attention: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  fail: 'border-destructive/40 bg-destructive/10 text-destructive',
};

function PaidReport({
  data,
  copy,
  language,
}: {
  data: AuctionReportSuccess;
  copy: AuctionReportCopy;
  language: Language;
}) {
  const report = data.report;
  const [copied, setCopied] = useState(false);
  if (!report) return null;

  const shareUrl =
    typeof window !== 'undefined' ? window.location.href : reportPath(data.reportRef);
  const generated = new Date(report.generatedAt);
  const generatedLabel = Number.isNaN(generated.getTime())
    ? report.generatedAt
    : generated.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard unavailable: leave the button label unchanged */
    }
  };

  const shareMessage =
    language === 'bn'
      ? `আমার নিলাম শিট রিপোর্ট দেখুন: ${report.chassis} — ${shareUrl}`
      : `My auction sheet report for ${report.chassis}: ${shareUrl}`;

  return (
    <div className="space-y-10">
      <section aria-labelledby="report-grades" className="border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <SectionHeading id="report-grades">{copy.paid.gradeTitle}</SectionHeading>
          <p className="text-[11px] text-muted-foreground">
            {copy.paid.generated}: {generatedLabel}
          </p>
        </div>
        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          <GradeCard label={copy.paid.gradeLabels.overall} value={report.sheet.overallGrade} />
          <GradeCard label={copy.paid.gradeLabels.exterior} value={report.sheet.exteriorGrade} />
          <GradeCard label={copy.paid.gradeLabels.interior} value={report.sheet.interiorGrade} />
          <GradeCard
            label={copy.paid.gradeLabels.odometer}
            value={report.sheet.odometerVerified ? copy.paid.verified : copy.paid.notVerified}
            tone={report.sheet.odometerVerified ? 'verified' : 'unverified'}
          />
        </div>
      </section>

      <section aria-labelledby="report-outcome" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <SectionHeading id="report-outcome">{copy.paid.outcomeTitle}</SectionHeading>
        </div>
        {(() => {
          const outcome = [
            { label: copy.summary.labels.result, value: report.preview.result ?? '' },
            {
              label: copy.summary.labels.startPrice,
              value:
                report.preview.startPriceJpy !== null &&
                report.preview.startPriceJpy !== undefined
                  ? formatJpy(report.preview.startPriceJpy, language)
                  : '',
            },
            {
              label: copy.summary.labels.finalPrice,
              value:
                report.preview.finalPriceJpy !== null &&
                report.preview.finalPriceJpy !== undefined
                  ? formatJpy(report.preview.finalPriceJpy, language)
                  : '',
            },
          ].filter((cell) => cell.value);
          if (outcome.length === 0) {
            return (
              <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">
                {copy.paid.outcomeEmpty}
              </p>
            );
          }
          return (
            <dl className="grid gap-px bg-border sm:grid-cols-3">
              {outcome.map((cell) => (
                <div key={cell.label} className="bg-card px-5 py-4 sm:px-6">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {cell.label}
                  </dt>
                  <dd className="mt-1 font-display text-xl font-semibold text-foreground">
                    {cell.value}
                  </dd>
                </div>
              ))}
            </dl>
          );
        })()}
      </section>

      <section aria-labelledby="report-history" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <SectionHeading id="report-history">{copy.paid.historyTitle}</SectionHeading>
        </div>
        {(report.history ?? []).length === 0 ? (
          <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">
            {copy.paid.historyEmpty}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
              <caption className="sr-only">{copy.paid.historyTitle}</caption>
              <thead>
                <tr className="border-b border-border">
                  {[
                    copy.paid.history.auction,
                    copy.paid.history.date,
                    copy.paid.history.lot,
                    copy.paid.history.result,
                    copy.paid.history.score,
                    copy.paid.history.mileage,
                    copy.paid.history.startPrice,
                    copy.paid.history.finalPrice,
                  ].map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(report.history ?? []).map((entry, index) => (
                  <tr
                    key={`${entry.auctionHouse}-${entry.auctionDate}-${entry.lotNumber}-${index}`}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3.5 font-medium text-foreground first:pl-5 sm:first:pl-6">
                      {entry.auctionHouse || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">{entry.auctionDate || '—'}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">{entry.lotNumber || '—'}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">{entry.result || '—'}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">{entry.score || '—'}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {entry.mileageKm != null ? formatMileage(entry.mileageKm, language) : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {entry.startPriceJpy != null
                        ? formatJpy(entry.startPriceJpy, language)
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground last:pr-5 sm:last:pr-6">
                      {entry.finalPriceJpy != null
                        ? formatJpy(entry.finalPriceJpy, language)
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="report-photos" className="border border-border bg-card print:hidden">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <SectionHeading id="report-photos">{copy.paid.photosTitle}</SectionHeading>
        </div>
        {(report.sheet.photos ?? []).length === 0 ? (
          <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">
            {copy.paid.photosEmpty}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-4">
            {(report.sheet.photos ?? []).map((src, index) => (
              <a
                key={`${src}-${index}`}
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden border border-border bg-background"
              >
                <img
                  src={src}
                  alt={`${report.chassis} sheet photo ${index + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="report-notes" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <SectionHeading id="report-notes">{copy.paid.translationTitle}</SectionHeading>
        </div>
        <p className="whitespace-pre-line px-5 py-5 text-sm leading-relaxed text-foreground sm:px-6">
          {report.sheet.sheetTranslation || copy.paid.translationEmpty}
        </p>
      </section>

      <section aria-labelledby="report-damage" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <SectionHeading id="report-damage">{copy.paid.damageTitle}</SectionHeading>
        </div>
        {report.sheet.damageNotes.length === 0 ? (
          <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">{copy.paid.damageEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <caption className="sr-only">{copy.paid.damageTitle}</caption>
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:px-6"
                  >
                    {copy.paid.damageArea}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
                  >
                    {copy.paid.damageCode}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:px-6"
                  >
                    {copy.paid.damageNote}
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.sheet.damageNotes.map((note, index) => (
                  <tr
                    key={`${note.area}-${note.code}-${index}`}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-foreground sm:px-6">
                      {note.area}
                    </td>
                    <td className="px-4 py-4">
                      {note.code ? (
                        <span className="inline-block border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                          {note.code}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm leading-relaxed text-muted-foreground sm:px-6">
                      {note.note || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="report-inspection" className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <SectionHeading id="report-inspection">{copy.paid.inspectionTitle}</SectionHeading>
          </div>
          {report.sheet.inspectionPoints.length === 0 ? (
            <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">
              {copy.paid.translationEmpty}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {report.sheet.inspectionPoints.map((point, index) => (
                <li
                  key={`${point.label}-${index}`}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{point.label}</p>
                    {point.note && (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {point.note}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      STATUS_STYLES[point.status]
                    }`}
                  >
                    {copy.paid.status[point.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="report-equipment" className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <SectionHeading id="report-equipment">{copy.paid.equipmentTitle}</SectionHeading>
          </div>
          {report.sheet.equipment.length === 0 ? (
            <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">
              {copy.paid.equipmentEmpty}
            </p>
          ) : (
            <ul className="flex flex-wrap gap-2 px-5 py-5 sm:px-6">
              {report.sheet.equipment.map((item) => (
                <li
                  key={item}
                  className="border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="border border-border bg-card p-5 sm:p-6 print:hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            {copy.paid.print}
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex h-11 items-center justify-center gap-2 border border-border px-5 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {copied ? (
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Clipboard className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? copy.paid.copied : copy.paid.copyLink}
          </button>
          <a
            href={whatsappLink(shareMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 border border-border px-5 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {copy.paid.whatsapp}
          </a>
          <Link
            to="/japan-import"
            className="inline-flex h-11 items-center justify-center gap-2 border border-border px-5 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {copy.paid.browse}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <p className="flex items-start gap-2 border-l-2 border-primary pl-4 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        {copy.paid.disclaimer}
      </p>

      <p className="text-[10px] leading-relaxed text-muted-foreground">
        Vehicle identity data enriched by{' '}
        <a
          href="https://jpsheet.com/decoder-api/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-border underline-offset-2 hover:text-primary"
        >
          JP Sheet Decoder
        </a>
        .
      </p>
    </div>
  );
}

function LoadingState({ copy }: { copy: AuctionReportCopy }) {
  return (
    <div role="status" aria-live="polite" className="border border-border bg-card p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <Loader2 className="mt-0.5 h-6 w-6 shrink-0 animate-spin text-primary" aria-hidden="true" />
        <div>
          <p className="font-display text-xl font-semibold text-foreground">{copy.loading.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.loading.body}</p>
        </div>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-11 animate-pulse bg-muted" />
        ))}
      </div>
    </div>
  );
}

function ErrorState({
  copy,
  message,
  onRetry,
}: {
  copy: AuctionReportCopy;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="border border-border bg-card p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-border text-primary">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground sm:text-2xl">
            {copy.error.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {message || copy.error.body}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {copy.error.retry}
            </button>
            <Link
              to="/auction-verification"
              className="inline-flex h-11 items-center justify-center gap-2 border border-border px-5 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {copy.error.back}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotFoundState({ copy }: { copy: AuctionReportCopy }) {
  return (
    <div className="border border-border bg-card p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-border text-primary">
          <Info className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground sm:text-2xl">
            {copy.notFound.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {copy.notFound.body}
          </p>
          <Link
            to="/auction-verification"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {copy.notFound.cta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function PendingNotice({ copy }: { copy: AuctionReportCopy }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3 border border-primary/40 bg-primary/5 p-4 sm:p-5"
    >
      <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-primary" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-foreground">{copy.paid.pendingTitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {copy.paid.pendingBody}
        </p>
      </div>
    </div>
  );
}

export const AuctionReportPage = () => {
  const { reportId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const copy = getAuctionReportCopy(language);
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const paidReturn = searchParams.get('paid') === '1';

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let attempts = 0;

    const run = async () => {
      const result = await fetchReport(reportId);
      if (cancelled) return;

      if (!result.ok) {
        setState({ status: 'error', code: result.code, message: result.message });
        return;
      }

      setState({ status: 'ready', data: result.data });

      // Returning from the payment gateway: poll briefly while the success
      // handler marks the report paid, so the page unlocks without a reload.
      if (!result.data.paid && paidReturn && attempts < 8) {
        attempts += 1;
        timer = window.setTimeout(run, 2000);
      }
    };

    setState({ status: 'loading' });
    void run();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [reportId, paidReturn, attempt]);

  const ready = state.status === 'ready' ? state.data : null;
  const preview = ready?.preview ?? null;

  const heading =
    preview && [preview.manufacturer, preview.model].filter(Boolean).join(' ')
      ? [preview.manufacturer, preview.model].filter(Boolean).join(' ')
      : state.status === 'loading'
        ? copy.loading.title
        : state.status === 'error' && state.code === 'not_found'
          ? copy.notFound.title
          : copy.error.title;

  return (
    <div className="min-h-dvh bg-background text-foreground auction-report-print">
      <PageHead
        path={`/auction-verification/report/${reportId}`}
        seo={{
          title: copy.meta.title,
          description: copy.meta.description,
          h1: heading,
          image: '/og/inventory.png',
        }}
        noindex
      />

      <section className="relative overflow-hidden border-b border-border bg-black text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_82%_18%,rgba(214,0,28,0.16),transparent_65%)]"
        />
        <div className="container relative py-10 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/auction-verification"
              className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {copy.header.back}
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              {preview?.sandbox && (
                <span className="border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-400">
                  {copy.header.demoBadge}
                </span>
              )}
              {ready && (
                <span
                  className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                    ready.paid
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-white/20 bg-white/[0.04] text-white/60'
                  }`}
                >
                  {ready.paid ? copy.header.unlockedBadge : copy.header.lockedBadge}
                </span>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="min-w-0">
              <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/55 sm:text-[11px]">
                <span className="h-px w-9 bg-primary" aria-hidden="true" />
                {copy.header.eyebrow}
              </p>
              <h1 className="font-display text-[clamp(2.1rem,5vw,3.8rem)] font-bold leading-[0.98] tracking-[-0.04em] text-white">
                {heading}
              </h1>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-white/50">
                {preview?.chassis}
                {preview?.auctionHouse ? ` · ${preview.auctionHouse}` : ''}
                {preview?.lotNumber ? ` · Lot ${preview.lotNumber}` : ''}
              </p>
              <p className="mt-2 break-all font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
                {copy.summary.labels.reportRef}: {reportId}
              </p>
            </div>

            {preview && (preview.score || preview.grade) && (
              <div className="shrink-0 border border-white/15 bg-white/[0.03] px-6 py-4 sm:text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
                  {copy.summary.labels.grade}
                </p>
                <p
                  className={`mt-1 font-display text-6xl font-bold leading-none ${gradeTextClass(preview.score || preview.grade)}`}
                >
                  {preview.score || preview.grade}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <main className="py-12 sm:py-20">
        <div className="container space-y-10">
          {state.status === 'loading' && <LoadingState copy={copy} />}

          {state.status === 'error' && state.code === 'not_found' && <NotFoundState copy={copy} />}

          {state.status === 'error' && state.code !== 'not_found' && (
            <ErrorState
              copy={copy}
              message={state.message}
              onRetry={() => setAttempt((value) => value + 1)}
            />
          )}

          {state.status === 'ready' && (
            <>
              <SummaryGrid preview={state.data.preview} copy={copy} language={language} />

              {!state.data.paid && paidReturn && <PendingNotice copy={copy} />}

              {state.data.paid ? (
                <PaidReport data={state.data} copy={copy} language={language} />
              ) : (
                <LockedPanel
                  data={state.data}
                  copy={copy}
                  language={language}
                  onUnlocked={() => setAttempt((value) => value + 1)}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AuctionReportPage;
