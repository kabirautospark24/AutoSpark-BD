import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCorsPreflight, corsOrigin, setCors } from '../_cors.js';
import { AUCTION_REPORT_REF_PATTERN, fetchAuctionFullReport, reportPriceBdt } from '../_auction.js';
import {
  claimAuctionReportFetch,
  findPaidAuctionOrderByReport,
  getAuctionReport,
  markAuctionOrderPaid,
  recordAuctionReportFetchFailure,
  saveAuctionFullReport,
} from '../_auctionDb.js';
import { enforceRateLimit } from './_shared.js';

const LOCKED_SECTIONS = [
  'Translated inspector notes',
  'Panel-by-panel damage and repair map',
  'Odometer and auction-day mileage verification',
  'Factory equipment recorded on the sheet',
];

/**
 * GET /api/auction/report?ref=<reportRef>
 *
 * Returns the preview to anyone holding the opaque reference. The full sheet is
 * only included once the report is paid for. If the payment callback unlocked
 * the order but missed the report (for example during a database hiccup), a
 * paid order for the same report is used to unlock it on read.
 */
export default async function handler(request: VercelRequest, response: VercelResponse) {
  const origin = corsOrigin(request.headers.origin as string | undefined);
  if (handleCorsPreflight(request, response, origin, 'GET, OPTIONS')) return;

  if (request.method !== 'GET') {
    setCors(response, origin);
    return response.status(405).json({ ok: false, code: 'error', message: 'Method not allowed' });
  }

  response.setHeader('Cache-Control', 'no-store');

  const limited = enforceRateLimit(request, 'auction-report', 180, 10 * 60 * 1000);
  if (!limited.ok) {
    setCors(response, origin);
    response.setHeader('Retry-After', String(limited.retryAfterSeconds));
    return response.status(429).json({
      ok: false,
      code: 'rate_limited',
      message: `Too many requests. Please try again in ${limited.retryAfterSeconds} seconds.`,
    });
  }

  const raw = request.query.ref;
  const reportRef = (Array.isArray(raw) ? raw[0] : raw || '').trim();

  if (!reportRef || !AUCTION_REPORT_REF_PATTERN.test(reportRef)) {
    setCors(response, origin);
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'A valid report reference is required.',
    });
  }

  try {
    let row = await getAuctionReport(reportRef);

    if (!row) {
      setCors(response, origin);
      return response.status(404).json({
        ok: false,
        code: 'not_found',
        message: 'This report could not be found. Check the link or run the chassis search again.',
      });
    }

    if (!row.paid) {
      const paidOrder = await findPaidAuctionOrderByReport(reportRef);
      if (paidOrder) {
        const unlocked = await markAuctionOrderPaid(paidOrder.tran_id, {
          val_id: paidOrder.val_id,
          gateway_status: paidOrder.gateway_status,
        });
        if (unlocked) {
          row = (await getAuctionReport(reportRef)) ?? { ...row, paid: true };
        }
      }
    }

    // For live JP Sheet reports we only spend a credit after payment. Fetch the
    // full report lazily on first paid access, then persist it.
    if (row.paid && !row.full_report_fetched && !row.sandbox) {
      // A stored report id means the official free re-open path is available.
      const canReopenForFree = Boolean(row.provider_report_id);
      if (!canReopenForFree) {
        const claimed = await claimAuctionReportFetch(row.report_ref, 120);
        if (!claimed) {
          // A concurrent request (or a reload inside the cooldown) may have
          // completed the fetch already. Re-read before refusing.
          const latest = await getAuctionReport(reportRef);
          if (latest?.full_report_fetched) {
            row = latest;
          } else {
            setCors(response, origin);
            return response.status(503).json({
              ok: false,
              code: 'provider_busy',
              message:
                'Your payment is confirmed. The full auction sheet is being prepared and will unlock automatically. Please retry in a minute — no extra payment is needed.',
            });
          }
        }
      }

      if (row.paid && !row.full_report_fetched && !row.sandbox) {
        const fetched = await fetchAuctionFullReport(row.chassis_number, row.provider_ref, {
          reportRef: row.report_ref,
          generatedAt: row.report.generatedAt,
          preview: row.preview,
          providerReportId: row.provider_report_id,
        });

        if (fetched.kind === 'found') {
          const saved = await saveAuctionFullReport(
            row.report_ref,
            fetched.report,
            fetched.report.preview,
            { providerReportId: fetched.report.providerReportId ?? null }
          );
          if (saved) {
            row = (await getAuctionReport(reportRef)) ?? {
              ...row,
              report: fetched.report,
              preview: fetched.report.preview,
              full_report_fetched: true,
            };
          } else {
            // saveAuctionFullReport keeps a process-local fallback, so this
            // response does not force a second paid provider call.
            row = {
              ...row,
              report: fetched.report,
              preview: fetched.report.preview,
              full_report_fetched: true,
            };
          }
        } else {
          const message =
            fetched.kind === 'unavailable' && fetched.message
              ? fetched.message
              : 'Your payment is confirmed, but the full auction sheet could not be fetched right now. Please refresh in a moment — no extra payment is needed.';
          await recordAuctionReportFetchFailure(row.report_ref, message).catch(() => undefined);
          console.error('[auction/report] paid report fetch failed', row.report_ref, fetched.kind);
          setCors(response, origin);
          return response.status(503).json({
            ok: false,
            code: fetched.kind === 'unavailable' ? 'provider_unavailable' : 'provider_error',
            message,
          });
        }
      }
    }

    const base = {
      ok: true as const,
      reportRef: row.report_ref,
      paid: row.paid,
      sandbox: row.sandbox,
      provider: row.provider,
      priceBdt: row.price_bdt || reportPriceBdt(),
      generatedAt: row.report.generatedAt,
      preview: row.preview,
    };

    setCors(response, origin);

    if (!row.paid) {
      return response.status(200).json({ ...base, lockedSections: LOCKED_SECTIONS });
    }

    return response.status(200).json({
      ...base,
      report: row.report,
      lockedSections: [],
    });
  } catch (error) {
    console.error('[auction/report] server error', error);
    setCors(response, origin);
    return response.status(500).json({
      ok: false,
      code: 'error',
      message: 'The report could not be loaded. Please retry.',
    });
  }
}
