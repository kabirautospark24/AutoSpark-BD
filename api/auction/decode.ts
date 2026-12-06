import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCorsPreflight, corsOrigin, setCors } from '../_cors.js';
import { decodeVehicle } from '../_decoder.js';
import { isValidChassis, normalizeChassis } from '../_auction.js';
import { enforceRateLimit, readJsonBody } from './_shared.js';

function queryValue(request: VercelRequest, key: string): string {
  const value = request.query[key];
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : '';
  return typeof value === 'string' ? value : '';
}

function inputFromRequest(request: VercelRequest): string {
  if (request.method === 'GET') {
    return (
      queryValue(request, 'vin') ||
      queryValue(request, 'chassis') ||
      queryValue(request, 'code') ||
      queryValue(request, 'q')
    );
  }

  const body = readJsonBody(request);
  const candidate = body.vin ?? body.chassisNumber ?? body.chassis ?? body.code ?? body.q;
  return typeof candidate === 'string' ? candidate : '';
}

/**
 * GET  /api/auction/decode?vin=NZE141-6048723
 * POST /api/auction/decode  { "vin": "JTDKARFU2J3060748" }
 *
 * Free vehicle identity decoder. Proxy of the keyless JP Sheet decoder API,
 * normalised for the UI. It does not prove that a specific car was auctioned;
 * that remains the job of /api/auction/search and the paid report.
 */
export default async function handler(request: VercelRequest, response: VercelResponse) {
  const origin = corsOrigin(request.headers.origin as string | undefined);
  if (handleCorsPreflight(request, response, origin, 'GET, POST, OPTIONS')) return;

  if (request.method !== 'GET' && request.method !== 'POST') {
    setCors(response, origin);
    return response.status(405).json({ ok: false, code: 'error', message: 'Method not allowed' });
  }

  const limited = enforceRateLimit(request, 'auction-decode', 60, 10 * 60 * 1000);
  if (!limited.ok) {
    setCors(response, origin);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Retry-After', String(limited.retryAfterSeconds));
    return response.status(429).json({
      ok: false,
      code: 'rate_limited',
      message: `Too many decode requests. Please try again in ${limited.retryAfterSeconds} seconds.`,
    });
  }

  const chassis = normalizeChassis(inputFromRequest(request));
  if (!isValidChassis(chassis)) {
    setCors(response, origin);
    response.setHeader('Cache-Control', 'no-store');
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'Enter a Japanese chassis number or a 17-character VIN.',
    });
  }

  const lookup = await decodeVehicle(chassis);
  setCors(response, origin);

  if (lookup.kind === 'found') {
    // Model identity data is not personal and changes rarely.
    response.setHeader('Cache-Control', 'public, max-age=3600');
    return response.status(200).json({ ok: true, decoded: lookup.decoded });
  }

  response.setHeader('Cache-Control', 'no-store');

  if (lookup.kind === 'invalid') {
    return response.status(400).json({ ok: false, code: 'invalid', message: lookup.message });
  }

  if (lookup.kind === 'not_found') {
    return response.status(404).json({
      ok: false,
      code: 'not_found',
      message: 'No vehicle identity record was found for this chassis number or VIN.',
    });
  }

  if (lookup.kind === 'rate_limited') {
    if (lookup.retryAfterSeconds) {
      response.setHeader('Retry-After', String(lookup.retryAfterSeconds));
    }
    return response.status(429).json({
      ok: false,
      code: 'rate_limited',
      message: lookup.message,
    });
  }

  return response.status(503).json({
    ok: false,
    code: 'unavailable',
    message: lookup.message || 'The vehicle decoder is temporarily unavailable.',
  });
}
