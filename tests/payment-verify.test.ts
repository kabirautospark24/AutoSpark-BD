import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getAuctionOrder, getOrder } = vi.hoisted(() => ({
  getAuctionOrder: vi.fn(),
  getOrder: vi.fn(),
}));

vi.mock('../api/_auctionDb', () => ({ getAuctionOrder }));
vi.mock('../api/_db', () => ({ getOrder }));

import { verifyBoundPayment } from '../api/payment/_helpers';

type GatewayPayload = {
  status?: string;
  tran_id?: string;
  amount?: number | string | null;
  currency?: string | null;
};

function stubValidation(payload: GatewayPayload) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => payload,
    }))
  );
}

describe('verifyBoundPayment', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.SSLCZ_IS_LIVE = 'false';
    process.env.SSLCOMMERZ_STORE_ID = 'store';
    process.env.SSLCOMMERZ_STORE_PASSWORD = 'pass';
    getAuctionOrder.mockReset();
    getOrder.mockReset();
    getAuctionOrder.mockResolvedValue(null);
    getOrder.mockResolvedValue(null);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  it('accepts a validated BDT payment that matches the auction order', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: 'BDT' });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result.ok).toBe(true);
  });

  it('rejects an under-payment against the stored auction order', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 100, currency: 'BDT' });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'amount' });
  });

  it('prefers the auction order over the generic order when both exist', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: 'BDT' });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });
    getOrder.mockResolvedValue({ tran_id: 't1', amount: 100, status: 'pending' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result.ok).toBe(true);
    expect(getOrder).not.toHaveBeenCalled();
  });

  it('rejects a missing gateway amount instead of skipping the check', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: null, currency: 'BDT' });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'amount' });
  });

  it('rejects a non-BDT currency even when the amount matches', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: 'USD' });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'currency' });
  });

  it('rejects a missing currency', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: null });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'currency' });
  });

  it('falls back to the callback amount when no order row is available', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: 'BDT' });

    const result = await verifyBoundPayment({
      valId: 'v1',
      tranId: 't1',
      callbackAmount: 800,
    });
    expect(result.ok).toBe(true);
  });

  it('rejects when there is no order and no callback amount to compare', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: 'BDT' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'amount' });
  });

  it('rejects a validation bound to a different transaction', async () => {
    stubValidation({ status: 'VALID', tran_id: 'other', amount: 800, currency: 'BDT' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'mismatch' });
  });

  it('rejects an invalid gateway validation status', async () => {
    stubValidation({ status: 'FAILED', tran_id: 't1', amount: 800, currency: 'BDT' });

    const result = await verifyBoundPayment({ valId: 'v1', tranId: 't1' });
    expect(result).toMatchObject({ ok: false, reason: 'invalid' });
  });

  it('rejects a FAILED IPN status even when validation says VALID', async () => {
    stubValidation({ status: 'VALID', tran_id: 't1', amount: 800, currency: 'BDT' });
    getAuctionOrder.mockResolvedValue({ tran_id: 't1', amount: 800, status: 'pending' });

    const result = await verifyBoundPayment({
      valId: 'v1',
      tranId: 't1',
      rejectFailedStatus: true,
      gatewayStatus: 'FAILED',
    });
    expect(result).toMatchObject({ ok: false, reason: 'invalid' });
  });
});
