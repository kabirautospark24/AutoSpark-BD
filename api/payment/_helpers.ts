/** Shared payment helpers: CORS (re-exported from ../_cors), validation, sanitized logging. */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getOrder } from '../_db.js';
import { getAuctionOrder } from '../_auctionDb.js';

export { ALLOWED_ORIGINS, corsOrigin, setCors, handleCorsPreflight } from '../_cors.js';

/** Vercel may deliver form-encoded bodies as an object, string, or Buffer. */
export function readBody(request: VercelRequest): Record<string, unknown> {
  const body = request.body as unknown;
  if (!body) return {};
  if (Buffer.isBuffer(body)) {
    return Object.fromEntries(new URLSearchParams(body.toString('utf8')));
  }
  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
      } catch {
        /* fall through to URL-encoded parsing */
      }
    }
    return Object.fromEntries(new URLSearchParams(body));
  }
  if (typeof body === 'object') return body as Record<string, unknown>;
  return {};
}

/** Query string values merged with the parsed body (body wins). */
export function requestParams(request: VercelRequest): Record<string, unknown> {
  const query: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(request.query ?? {})) {
    query[key] = Array.isArray(value) ? value[0] : value;
  }
  return { ...query, ...readBody(request) };
}

export function stringParam(params: Record<string, unknown>, key: string): string {
  const value = params[key];
  return typeof value === 'string' ? value.trim() : '';
}

/** True when the caller explicitly asked for JSON (API/monitoring) instead of a browser redirect. */
export function wantsJson(request: VercelRequest): boolean {
  const format = request.query?.format;
  const requestedFormat = Array.isArray(format) ? format[0] : format;
  if (requestedFormat === 'json') return true;
  return String(request.headers.accept ?? '')
    .toLowerCase()
    .includes('application/json');
}

/** 303 redirect that converts the gateway's POST into a GET on the SPA result page. */
export function redirectTo(response: VercelResponse, location: string): void {
  response.statusCode = 303;
  response.setHeader('Location', location);
  response.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  response.end();
}

/** Public site origin used for gateway callbacks and post-payment redirects. */
export function getSiteUrl(request: VercelRequest): string {
  const configured = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = String(request.headers['x-forwarded-proto'] || 'https')
    .split(',')[0]
    .trim();
  const host = String(
    request.headers['x-forwarded-host'] || request.headers.host || 'www.autosparkbd.com'
  )
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

export function gatewayBaseUrl(): string {
  const isLive = (process.env.SSLCZ_IS_LIVE || 'true').toLowerCase() !== 'false';
  return isLive ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';
}

const BD_PHONE = /^01[3-9]\d{8}$/;

export interface CartItem {
  price?: number;
  qty?: number;
  quantity?: number;
  name?: string;
}

export interface InitPayload {
  cart?: CartItem[];
  /** JSON-string cart (CheckoutPage path via the Appwrite proxy). */
  cart_items?: string;
  total_amount?: number | string;
  customer_name?: string;
  mobile?: string;
  email?: string;
  address?: string;
  thana?: string;
  district?: string;
}

function parseCartItems(body: InitPayload): CartItem[] | null {
  const { cart, cart_items } = body ?? {};
  if (Array.isArray(cart)) return cart;
  if (typeof cart_items === 'string' && cart_items.length <= 100_000) {
    try {
      const parsed = JSON.parse(cart_items);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      /* not JSON — treated as missing */
    }
  }
  return null;
}

export function validateInitPayload(body: InitPayload): {
  ok: boolean;
  error?: string;
  amount?: number;
} {
  const { total_amount, customer_name, mobile, address, thana, district } = body ?? {};
  if (!customer_name || String(customer_name).trim().length < 3)
    return { ok: false, error: 'Invalid customer name' };
  if (!mobile || !BD_PHONE.test(String(mobile).trim()))
    return { ok: false, error: 'Invalid BD mobile (01XXXXXXXXX)' };
  if (!address || String(address).trim().length < 5) return { ok: false, error: 'Invalid address' };
  if (!thana || !district) return { ok: false, error: 'Thana/district required' };
  // Items are required (cart array or cart_items JSON string — all real callers send one).
  // The server-derived sum is authoritative; the client's total_amount is a cross-check only.
  const items = parseCartItems(body);
  if (!items || items.length === 0 || items.length > 100)
    return { ok: false, error: 'Invalid cart' };
  for (const it of items) {
    const price = Number(it?.price);
    const qty = Number(it?.qty ?? it?.quantity ?? 1);
    if (!Number.isFinite(price) || price < 0 || price > 5000000)
      return { ok: false, error: 'Invalid cart price' };
    if (!Number.isInteger(qty) || qty < 1 || qty > 99)
      return { ok: false, error: 'Invalid cart quantity' };
  }
  const sum = items.reduce((s, it) => s + Number(it.price) * Number(it.qty ?? it.quantity ?? 1), 0);
  if (!Number.isFinite(sum) || sum < 10 || sum > 5000000)
    return { ok: false, error: 'Invalid amount (10–5000000 BDT)' };
  const claimed = Number(total_amount);
  if (Number.isFinite(claimed) && Math.abs(sum - claimed) > Math.max(1, sum * 0.02)) {
    return { ok: false, error: 'Amount mismatch with cart total' };
  }
  if (String(customer_name).length > 100 || String(address).length > 500)
    return { ok: false, error: 'Field too long' };
  return { ok: true, amount: Math.round(sum) };
}

export function newTranId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `autospark-${Date.now()}-${rand}`;
}

export interface SSLValidation {
  valid: boolean;
  amount?: number;
  tranId?: string;
  currency?: string;
  raw?: { status?: unknown; tran_id?: unknown; amount?: unknown; currency?: unknown };
}

/** Verify transaction with SSLCommerz validation API (server-to-server). */
export async function validateWithSSLCommerz(valId: string): Promise<SSLValidation> {
  const STORE_ID = process.env.SSLCOMMERZ_STORE_ID || process.env.STORE_ID;
  const STORE_PASS = process.env.SSLCOMMERZ_STORE_PASSWORD || process.env.STORE_PASS;
  const IS_LIVE = (process.env.SSLCZ_IS_LIVE || 'true') !== 'false';
  if (!STORE_ID || !STORE_PASS || !valId) return { valid: false };
  const base = IS_LIVE ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';
  try {
    const url = `${base}/validator/api/validationserverAPI.php?val_id=${encodeURIComponent(valId)}&store_id=${encodeURIComponent(STORE_ID)}&store_passwd=${encodeURIComponent(STORE_PASS)}&v=1&format=json`;
    const r = await fetch(url);
    if (!r.ok) return { valid: false };
    const data = await r.json();
    const status = String(data?.status ?? '').toUpperCase();
    if (status === 'VALID' || status === 'VALIDATED') {
      return {
        valid: true,
        amount: Number(data.amount),
        tranId: String(data.tran_id ?? ''),
        currency: String(data.currency ?? '').trim().toUpperCase(),
        raw: {
          status: data.status,
          tran_id: data.tran_id,
          amount: data.amount,
          currency: data.currency,
        },
      };
    }
    return { valid: false, raw: { status: data.status } };
  } catch {
    return { valid: false };
  }
}

/** Payment amount tolerance: SSLCommerz may round by <= 1 BDT. */
export function isAmountWithinTolerance(actual: number, expected: number): boolean {
  return Math.abs(actual - expected) <= 1;
}

export type PaymentBindFailure = 'invalid' | 'mismatch' | 'amount' | 'currency';
export type PaymentBindResult =
  | { ok: true; check: SSLValidation }
  | { ok: false; reason: PaymentBindFailure; check: SSLValidation };

/**
 * Shared verification for SSLCommerz success/IPN callbacks:
 * 1. server-to-server validation of val_id,
 * 2. binding of the validation to OUR tran_id,
 * 3. optional rejection of a FAILED gateway status,
 * 4. currency must be BDT (the store only sells in BDT),
 * 5. the gateway-validated amount must be a real positive number,
 * 6. amount cross-check against server truth: the auction order first, then the
 *    generic order, then the callback amount. The gateway amount is never used
 *    as its own expected value, so a valid under-payment cannot unlock an order.
 *
 * The 1-BDT tolerance matches SSLCommerz rounding behaviour.
 */
export async function verifyBoundPayment(opts: {
  valId: string;
  tranId: string;
  /** Amount reported by the gateway callback (IPN body / success query). */
  callbackAmount?: unknown;
  /** IPN only: treat a FAILED gateway status as a failed verification. */
  rejectFailedStatus?: boolean;
  /** Gateway-reported status (IPN body `status`). */
  gatewayStatus?: unknown;
}): Promise<PaymentBindResult> {
  const { valId, tranId, callbackAmount, rejectFailedStatus, gatewayStatus } = opts;

  const check = await validateWithSSLCommerz(valId);
  if (!check.valid) return { ok: false, reason: 'invalid', check };

  // Bind the validation to OUR transaction (a valid val_id from another order must not mark this one paid).
  if (!check.tranId || check.tranId !== tranId) return { ok: false, reason: 'mismatch', check };

  if (rejectFailedStatus && String(gatewayStatus ?? '').toUpperCase() === 'FAILED') {
    return { ok: false, reason: 'invalid', check };
  }

  // The shop only charges in BDT. A validated payment in another currency is not ours.
  const currency = String(check.currency ?? check.raw?.currency ?? '')
    .trim()
    .toUpperCase();
  if (currency !== 'BDT') return { ok: false, reason: 'currency', check };

  // The validated charge must be a real, positive amount. A missing/garbage
  // gateway amount must never be silently skipped.
  const gatewayAmount = Number(check.amount);
  if (!Number.isFinite(gatewayAmount) || gatewayAmount <= 0) {
    return { ok: false, reason: 'amount', check };
  }

  // Server truth first: auction order (when present), then generic order, then
  // the callback amount. Never use the gateway amount as the expected value.
  const auctionOrder = await getAuctionOrder(tranId);
  const order = auctionOrder ? null : await getOrder(tranId);
  const storedAmount = auctionOrder?.amount ?? order?.amount;
  const callback = Number(callbackAmount);
  const expected =
    Number.isFinite(Number(storedAmount)) && Number(storedAmount) > 0
      ? Number(storedAmount)
      : Number.isFinite(callback) && callback > 0
        ? callback
        : NaN;

  if (!Number.isFinite(expected) || !isAmountWithinTolerance(gatewayAmount, expected)) {
    return { ok: false, reason: 'amount', check };
  }

  return { ok: true, check };
}
