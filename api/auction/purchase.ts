import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCorsPreflight, corsOrigin, setCors } from '../_cors.js';
import {
  AUCTION_REPORT_REF_PATTERN,
  auctionSandboxAllowed,
  reportPriceBdt,
} from '../_auction.js';
import { getAuctionReport, saveAuctionOrder, updateAuctionOrderStatus } from '../_auctionDb.js';
import { upsertOrder } from '../_db.js';
import { gatewayBaseUrl, getSiteUrl, newTranId } from '../payment/_helpers.js';
import { enforceRateLimit, readJsonBody } from './_shared.js';

const BD_PHONE = /^01[3-9]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function stringField(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * POST /api/auction/purchase
 *
 * Server-authoritative report purchase. The client cannot choose the price; it
 * is read from the persisted report. Creates both the generic order row used by
 * the existing payment handlers and an auction-specific order row, then opens
 * an SSLCommerz session using the same callback endpoints as the shop.
 */
export default async function handler(request: VercelRequest, response: VercelResponse) {
  const origin = corsOrigin(request.headers.origin as string | undefined);
  if (handleCorsPreflight(request, response, origin, 'POST, OPTIONS')) return;

  if (request.method !== 'POST') {
    setCors(response, origin);
    return response.status(405).json({ ok: false, code: 'error', message: 'Method not allowed' });
  }

  response.setHeader('Cache-Control', 'no-store');

  const limited = enforceRateLimit(request, 'auction-purchase', 12, 10 * 60 * 1000);
  if (!limited.ok) {
    setCors(response, origin);
    response.setHeader('Retry-After', String(limited.retryAfterSeconds));
    return response.status(429).json({
      ok: false,
      code: 'rate_limited',
      message: `Too many attempts. Please try again in ${limited.retryAfterSeconds} seconds.`,
    });
  }

  const body = readJsonBody(request);
  const reportRef = stringField(body, 'reportRef');
  const customerName = stringField(body, 'customer_name');
  const mobile = stringField(body, 'mobile');
  const emailRaw = stringField(body, 'email');

  if (!reportRef || !AUCTION_REPORT_REF_PATTERN.test(reportRef)) {
    setCors(response, origin);
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'A valid report reference is required.',
    });
  }

  if (customerName.length < 3 || customerName.length > 100) {
    setCors(response, origin);
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'Enter your full name (at least 3 characters).',
    });
  }

  if (!BD_PHONE.test(mobile)) {
    setCors(response, origin);
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX).',
    });
  }

  const email = emailRaw || 'customer@autosparkbd.com';
  if (email.length > 120 || !EMAIL.test(email)) {
    setCors(response, origin);
    return response.status(400).json({
      ok: false,
      code: 'invalid',
      message: 'Enter a valid email address, or leave it blank.',
    });
  }

  try {
    const report = await getAuctionReport(reportRef);
    if (!report) {
      setCors(response, origin);
      return response.status(404).json({
        ok: false,
        code: 'not_found',
        message: 'This report could not be found. Run the chassis search again.',
      });
    }

    if (report.paid) {
      setCors(response, origin);
      return response.status(200).json({
        ok: true,
        alreadyPaid: true,
        message: 'This report is already unlocked.',
      });
    }

    // Never sell demo data on a production deployment, even if a stale sandbox
    // row is still reachable through an old link.
    if (report.sandbox && !auctionSandboxAllowed()) {
      setCors(response, origin);
      return response.status(503).json({
        ok: false,
        code: 'unavailable',
        message:
          'Demo reports are disabled on this environment. Run the chassis search again to create a live report.',
      });
    }

    const STORE_ID = process.env.SSLCOMMERZ_STORE_ID || process.env.STORE_ID;
    const STORE_PASSWORD = process.env.SSLCOMMERZ_STORE_PASSWORD || process.env.STORE_PASS;
    if (!STORE_ID || !STORE_PASSWORD) {
      console.error('[auction/purchase] missing gateway credentials');
      setCors(response, origin);
      return response.status(500).json({
        ok: false,
        code: 'gateway',
        message: 'The payment gateway is not configured on this environment.',
      });
    }

    const amount = report.price_bdt || reportPriceBdt();
    const tranId = newTranId();
    const siteUrl = getSiteUrl(request);
    const productName = `Auction sheet report - ${report.chassis_number}`.slice(0, 200);
    const cartItem = {
      id: report.report_ref,
      name: productName,
      price: amount,
      quantity: 1,
    };

    // A failure here must not lose the purchase: the auction order is the
    // record the payment handlers use to unlock the report.
    const auctionOrderSaved = await saveAuctionOrder({
      tran_id: tranId,
      report_ref: report.report_ref,
      amount,
      status: 'pending',
      customer_name: customerName,
      mobile,
      email,
    });

    if (!auctionOrderSaved) {
      setCors(response, origin);
      return response.status(503).json({
        ok: false,
        code: 'unavailable',
        message: 'The report store is unavailable. No payment has been taken. Please retry.',
      });
    }

    await upsertOrder({
      tran_id: tranId,
      status: 'pending',
      amount,
      currency: 'BDT',
      customer_name: customerName,
      mobile,
      email,
      address: 'Digital delivery',
      thana: 'Rajshahi',
      district: 'Rajshahi',
      cart: [cartItem],
      source: 'auction',
    }).catch((error) => console.error('[auction/purchase] upsertOrder failed (non-fatal)', error));

    const params = new URLSearchParams();
    params.append('store_id', STORE_ID);
    params.append('store_passwd', STORE_PASSWORD);
    params.append('total_amount', String(amount));
    params.append('currency', 'BDT');
    params.append('tran_id', tranId);
    params.append('success_url', `${siteUrl}/api/payment/success`);
    params.append('fail_url', `${siteUrl}/api/payment/fail`);
    params.append('cancel_url', `${siteUrl}/api/payment/cancel`);
    params.append('ipn_url', `${siteUrl}/api/payment/ipn`);
    params.append('product_name', productName);
    params.append('product_category', 'Automotive report');
    params.append('product_profile', 'general');
    params.append('cus_name', customerName);
    params.append('cus_email', email);
    params.append('cus_add1', 'Digital delivery');
    params.append('cus_city', 'Rajshahi');
    params.append('cus_state', 'Rajshahi');
    params.append('cus_postcode', '6000');
    params.append('cus_country', 'Bangladesh');
    params.append('cus_phone', mobile);
    params.append('shipping_method', 'NO');
    params.append('ship_name', customerName);
    params.append('ship_add1', 'Digital delivery');
    params.append('ship_city', 'Rajshahi');
    params.append('ship_state', 'Rajshahi');
    params.append('ship_postcode', '6000');
    params.append('ship_country', 'Bangladesh');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let gatewayResponse: Response;
    try {
      gatewayResponse = await fetch(`${gatewayBaseUrl()}/gwprocess/v4/api.php`, {
        method: 'POST',
        body: params,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: controller.signal,
      });
    } catch (error) {
      console.error('[auction/purchase] gateway connection failed', error);
      await updateAuctionOrderStatus(tranId, 'failed').catch(() => undefined);
      setCors(response, origin);
      return response.status(503).json({
        ok: false,
        code: 'gateway',
        message: 'Could not reach the payment gateway. No charge was made. Please retry.',
      });
    } finally {
      clearTimeout(timeout);
    }

    const rawText = await gatewayResponse.text();
    let gatewayData: { status?: string; GatewayPageURL?: string; failedreason?: string } = {};
    try {
      gatewayData = rawText ? JSON.parse(rawText) : {};
    } catch {
      gatewayData = {};
    }

    if (!gatewayResponse.ok || gatewayData.status !== 'SUCCESS' || !gatewayData.GatewayPageURL) {
      console.error(
        '[auction/purchase] gateway rejected',
        gatewayResponse.status,
        rawText.slice(0, 400)
      );
      await updateAuctionOrderStatus(tranId, 'failed').catch(() => undefined);
      setCors(response, origin);
      return response.status(400).json({
        ok: false,
        code: 'gateway',
        message: `Payment could not be started: ${
          gatewayData.failedreason || 'gateway rejected the request'
        }`,
      });
    }

    setCors(response, origin);
    return response.status(200).json({
      ok: true,
      gatewayUrl: gatewayData.GatewayPageURL,
      tranId,
      amount,
    });
  } catch (error) {
    console.error('[auction/purchase] server error', error);
    setCors(response, origin);
    return response.status(500).json({
      ok: false,
      code: 'error',
      message: 'The purchase could not be started. No payment has been taken. Please retry.',
    });
  }
}
