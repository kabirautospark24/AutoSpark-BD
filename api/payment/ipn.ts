import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  corsOrigin,
  setCors,
  handleCorsPreflight,
  verifyBoundPayment,
  readBody,
} from './_helpers.js';
import { updateOrderStatus } from '../_db.js';
import { markAuctionOrderPaid, updateAuctionOrderStatus } from '../_auctionDb.js';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  const origin = corsOrigin(request.headers.origin as string | undefined);
  if (handleCorsPreflight(request, response, origin, 'POST, OPTIONS')) return;
  if (request.method !== 'POST') {
    setCors(response, origin);
    return response.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { tran_id, val_id, status, amount } = readBody(request);
    if (!tran_id || !val_id) {
      setCors(response, origin);
      return response.status(400).json({ error: 'Missing tran_id/val_id' });
    }
    // Server-to-server verification, tran_id binding and amount cross-check.
    const result = await verifyBoundPayment({
      valId: String(val_id),
      tranId: String(tran_id),
      callbackAmount: amount,
      rejectFailedStatus: true,
      gatewayStatus: status,
    });
    const tran = String(tran_id).slice(0, 40);

    const paymentReason = result.ok ? undefined : result.reason;

    let persisted = true;
    if (result.ok) {
      const orderPersisted = await updateOrderStatus(tran, 'paid', {
        val_id: String(val_id),
        gateway_status: String(result.check.raw?.status ?? status ?? 'VALID'),
      });
      const auctionPersisted = await markAuctionOrderPaid(tran, {
        val_id: String(val_id),
        gateway_status: String(result.check.raw?.status ?? status ?? 'VALID'),
      }).catch((error) => {
        console.error('[payment/ipn] auction unlock failed', error);
        return false;
      });
      persisted = orderPersisted || auctionPersisted;
    } else if (paymentReason !== 'amount' && paymentReason !== 'currency') {
      persisted = await updateOrderStatus(tran, 'failed', {
        val_id: String(val_id),
        gateway_status: String(status ?? 'FAILED'),
      });
      await updateAuctionOrderStatus(tran, 'failed', {
        gateway_status: String(status ?? 'FAILED'),
      }).catch(() => undefined);
    }

    console.log('[payment/ipn]', { tran, verified: result.ok && persisted, reason: paymentReason });
    setCors(response, origin);
    return response.status(200).json({ received: true, verified: result.ok && persisted, tran_id });
  } catch {
    setCors(response, origin);
    return response.status(500).json({ error: 'Server error' });
  }
}
