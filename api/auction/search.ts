import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCorsPreflight, corsOrigin, setCors } from '../_cors.js';
import { carapisConfigStatus } from '../_carapis.js';
import {
  AUCTION_PROVIDER,
  AUCTION_TEST_PROVIDER,
  auctionSandboxAllowed,
  isValidChassis,
  lookupAuctionPreview,
  mergeDecodedPreview,
  newReportRef,
  normalizeChassis,
  reportPriceBdt,
} from '../_auction.js';
import type { AuctionReportDocument } from '../_auction.js';
import { decodeVehicle } from '../_decoder.js';
import { findAuctionReportByChassis, saveAuctionReport } from '../_auctionDb.js';
import { enforceRateLimit, readJsonBody } from './_shared.js';

/**
 * POST /api/auction/search
 *
 * Validates a chassis number, asks the provider (or the deterministic sandbox),
 * persists the report server-side, and returns only the public preview and an
 * opaque report reference. The sheet itself is never sent to the browser until
 * the report has been paid for.
 *
 * Live mode uses the JP Sheet /search endpoint (free, no credit). The full
 * /report fetch (1 credit) happens only after payment is confirmed.
 */
export default async function handler(request: VercelRequest, response: VercelResponse) {
  const origin = corsOrigin(request.headers.origin as string | undefined);
  if (handleCorsPreflight(request, response, origin, 'POST, OPTIONS')) return;

  if (request.method !== 'POST') {
    setCors(response, origin);
    return response.status(405).json({ ok: false, code: 'error', message: 'Method not allowed' });
  }

  response.setHeader('Cache-Control', 'no-store');

  const limited = enforceRateLimit(request, 'auction-search', 30, 10 * 60 * 1000);
  if (!limited.ok) {
    setCors(response, origin);
    response.setHeader('Retry-After', String(limited.retryAfterSeconds));
    return response.status(429).json({
      ok: false,
      code: 'rate_limited',
      message: `Too many searches. Please try again in ${limited.retryAfterSeconds} seconds.`,
    });
  }

  const body = readJsonBody(request);
  const raw = typeof body.chassisNumber === 'string' ? body.chassisNumber : '';
  const chassis = normalizeChassis(raw);

  if (!isValidChassis(chassis)) {
    setCors(response, origin);
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'Enter the full chassis number, 4–25 characters, letters and numbers only.',
    });
  }

  try {
    // Reuse an existing report for the same chassis so a second search does not
    // create a second charge, and a paid report stays reachable. Sandbox rows
    // are only reused when this environment explicitly permits demo data.
    const existing = await findAuctionReportByChassis(chassis, {
      includeSandbox: auctionSandboxAllowed(),
    });
    if (existing) {
      const decodedLookup = await decodeVehicle(chassis);
      const decoded = decodedLookup.kind === 'found' ? decodedLookup.decoded : undefined;
      setCors(response, origin);
      const carapis = carapisConfigStatus();
      return response.status(200).json({
        ok: true,
        found: true,
        sandbox: existing.sandbox,
        provider: existing.provider,
        reportRef: existing.report_ref,
        priceBdt: existing.price_bdt || reportPriceBdt(),
        preview: existing.preview,
        paid: existing.paid,
        decoded,
        intelligence: {
          provider: 'carapis',
          status: carapis.ok ? 'ok' : carapis.status,
          message: carapis.ok ? null : carapis.message,
        },
      });
    }

    const reportRef = newReportRef();
    const generatedAt = new Date().toISOString();
    // Run auction lookup and free chassis decode in parallel. The decoder
    // (jpsheet.com decoder API, no key) enriches identity fields when the
    // auction source is sparse; it does not replace auction-sheet verification.
    const [lookup, decodedLookup] = await Promise.all([
      lookupAuctionPreview(chassis, { reportRef, generatedAt }),
      decodeVehicle(chassis),
    ]);
    const decoded = decodedLookup.kind === 'found' ? decodedLookup.decoded : undefined;

    if (lookup.kind === 'invalid') {
      setCors(response, origin);
      return response.status(422).json({
        ok: false,
        code: 'invalid',
        message: 'The provider rejected this chassis number. Check it against the auction listing.',
      });
    }

    if (lookup.kind === 'not_found') {
      setCors(response, origin);
      // The decoder is a separate, model-level source. If it recognised the
      // chassis/VIN, return it instead of a bare 404 so the customer still
      // sees the vehicle identity and the correct "no auction record" message.
      if (decoded) {
        return response.status(200).json({
          ok: true,
          found: false,
          auctionStatus: 'not_found',
          decoded,
          message: 'Vehicle decoded, but no Japanese auction record was found for this chassis.',
        });
      }
      return response.status(404).json({
        ok: false,
        code: 'not_found',
        message: 'No auction record was found for this chassis number.',
      });
    }

    if (lookup.kind === 'unavailable') {
      setCors(response, origin);
      if (decoded) {
        return response.status(200).json({
          ok: true,
          found: false,
          auctionStatus: 'unavailable',
          decoded,
          message:
            lookup.message ||
            'Auction records are temporarily unavailable. Please retry in a moment.',
        });
      }
      return response.status(503).json({
        ok: false,
        code: 'provider_unavailable',
        message:
          lookup.message ||
          'Auction records are temporarily unavailable. Please retry in a moment.',
      });
    }

    const mergedPreview = mergeDecodedPreview(lookup.preview, decoded ?? null);
    const fullReport: AuctionReportDocument = lookup.fullReport
      ? {
          ...lookup.fullReport,
          preview: mergeDecodedPreview(lookup.fullReport.preview, decoded ?? null),
        }
      : {
          reportRef,
          chassis,
          provider: mergedPreview.sandbox ? AUCTION_TEST_PROVIDER : AUCTION_PROVIDER,
          sandbox: mergedPreview.sandbox,
          generatedAt,
          priceBdt: reportPriceBdt(),
          preview: mergedPreview,
          sheet: {
            overallGrade: mergedPreview.score || mergedPreview.grade,
            exteriorGrade: '',
            interiorGrade: '',
            odometerVerified: false,
            sheetTranslation: '',
            damageNotes: [],
            inspectionPoints: [],
            equipment: [],
          },
        };

    const saved = await saveAuctionReport({
      report_ref: reportRef,
      chassis_number: chassis,
      provider: fullReport.provider,
      sandbox: fullReport.sandbox,
      price_bdt: fullReport.priceBdt,
      provider_ref: lookup.providerRef,
      provider_report_id: fullReport.providerReportId ?? null,
      full_report_fetched: Boolean(lookup.fullReport),
      preview: mergedPreview,
      report: fullReport,
      created_at: generatedAt,
    });

    if (!saved) {
      setCors(response, origin);
      return response.status(500).json({
        ok: false,
        code: 'error',
        message:
          'The report was generated but could not be saved. No payment has been taken. Please retry.',
      });
    }

    setCors(response, origin);
    const carapis = carapisConfigStatus();
    return response.status(200).json({
      ok: true,
      found: true,
      sandbox: fullReport.sandbox,
      provider: fullReport.provider,
      reportRef,
      priceBdt: fullReport.priceBdt,
      preview: mergedPreview,
      paid: false,
      decoded,
      intelligence: {
        provider: 'carapis',
        status: carapis.ok ? 'ok' : carapis.status,
        message: carapis.ok ? null : carapis.message,
      },
    });
  } catch (error) {
    console.error('[auction/search] server error', error);
    setCors(response, origin);
    return response.status(500).json({
      ok: false,
      code: 'error',
      message: 'The search could not be completed. No payment has been taken. Please retry.',
    });
  }
}
