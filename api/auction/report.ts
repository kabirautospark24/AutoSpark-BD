import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCorsPreflight, corsOrigin, setCors } from '../_cors.js';
import { AUCTION_REPORT_REF_PATTERN, reportPriceBdt } from '../_auction.js';
import {
  findPaidAuctionOrderByReport,
  getAuctionReport,
  markAuctionOrderPaid,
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
