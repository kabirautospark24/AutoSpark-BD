/**
 * Persistence for auction verification.
 *
 * Storage precedence matches api/_db.ts: Neon over HTTP first, then Supabase
 * REST, then a process-local Map used only when no database is configured
 * (local development / a preview without secrets). The in-memory fallback is
 * intentionally ephemeral and never used when a database is configured but
 * failing, so a paid report cannot silently disappear.
 */
import type { AuctionPreview, AuctionReportDocument } from './_auction.js';

export type AuctionOrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export type AuctionReportRow = {
  report_ref: string;
  chassis_number: string;
  provider: string;
  sandbox: boolean;
  price_bdt: number;
  paid: boolean;
  paid_at: string | null;
  provider_ref: string | null;
  full_report_fetched: boolean;
  preview: AuctionPreview;
  report: AuctionReportDocument;
  created_at: string;
};

export type AuctionOrderRow = {
  tran_id: string;
  report_ref: string;
  amount: number;
  status: AuctionOrderStatus;
  customer_name?: string | null;
  mobile?: string | null;
  email?: string | null;
  val_id?: string | null;
  gateway_status?: string | null;
  created_at?: string;
};

export type AuctionDbMode = 'neon' | 'supabase' | 'memory';

const memoryReports = new Map<string, AuctionReportRow>();
const memoryOrders = new Map<string, AuctionOrderRow>();

function dbUrl(): string {
  return process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '';
}
function supabaseUrl(): string {
  return process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
}
function supabaseKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
}

function dbEnabled(): boolean {
  return Boolean(dbUrl());
}
function supaEnabled(): boolean {
  return Boolean(supabaseUrl() && supabaseKey());
}
function dbConfigured(): boolean {
  return dbEnabled() || supaEnabled();
}

export function auctionDbMode(): AuctionDbMode {
  if (dbEnabled()) return 'neon';
  if (supaEnabled()) return 'supabase';
  return 'memory';
}

/** Minimal structural type of the Neon HTTP client we use (tagged-template SQL over HTTP). */
type NeonClient = { query: (text: string, params?: unknown[]) => Promise<unknown[]> };

async function neonSql(): Promise<NeonClient | null> {
  try {
    const mod = await import('@neondatabase/serverless');
    return mod.neon(dbUrl()) as unknown as NeonClient;
  } catch (error) {
    console.error('[auctionDb] neon load failed:', error);
    return null;
  }
}

async function neonQuery(text: string, params: unknown[] = []): Promise<unknown[]> {
  const sql = await neonSql();
  if (!sql) throw new Error('Neon database client unavailable');
  return await sql.query(text, params);
}

async function supaRequest(path: string, init: RequestInit): Promise<Response> {
  return fetch(`${supabaseUrl()}${path}`, {
    ...init,
    headers: {
      apikey: supabaseKey(),
      Authorization: `Bearer ${supabaseKey()}`,
      'Content-Type': 'application/json',
      ...((init.headers as Record<string, string>) ?? {}),
    },
  });
}

type ReportInsert = {
  report_ref: string;
  chassis_number: string;
  provider: string;
  sandbox: boolean;
  price_bdt: number;
  provider_ref?: string | null;
  full_report_fetched?: boolean;
  preview: AuctionPreview;
  report: AuctionReportDocument;
  created_at?: string;
};

function toReportRow(
  row: ReportInsert,
  paid = false,
  paidAt: string | null = null
): AuctionReportRow {
  return {
    report_ref: row.report_ref,
    chassis_number: row.chassis_number,
    provider: row.provider,
    sandbox: row.sandbox,
    price_bdt: row.price_bdt,
    paid,
    paid_at: paidAt,
    provider_ref: row.provider_ref ?? null,
    full_report_fetched: row.full_report_fetched ?? false,
    preview: row.preview,
    report: row.report,
    created_at: row.created_at ?? new Date().toISOString(),
  };
}

export async function saveAuctionReport(row: ReportInsert): Promise<boolean> {
  const createdAt = row.created_at ?? new Date().toISOString();
  const providerRef = row.provider_ref ?? null;
  const fullReportFetched = row.full_report_fetched ?? false;

  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `INSERT INTO auction_reports (report_ref, chassis_number, provider, sandbox, price_bdt, provider_ref, full_report_fetched, preview, report, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())
         ON CONFLICT (report_ref) DO UPDATE
           SET chassis_number=EXCLUDED.chassis_number,
               provider=EXCLUDED.provider,
               sandbox=EXCLUDED.sandbox,
               price_bdt=EXCLUDED.price_bdt,
               provider_ref=COALESCE(EXCLUDED.provider_ref, auction_reports.provider_ref),
               full_report_fetched=(auction_reports.full_report_fetched OR EXCLUDED.full_report_fetched),
               preview=EXCLUDED.preview,
               report=EXCLUDED.report,
               updated_at=NOW()
         RETURNING report_ref`,
        [
          row.report_ref,
          row.chassis_number,
          row.provider,
          row.sandbox,
          row.price_bdt,
          providerRef,
          fullReportFetched,
          JSON.stringify(row.preview),
          JSON.stringify(row.report),
          createdAt,
        ]
      );
      if (rows.length === 0) throw new Error('Report insert affected no rows');
      return true;
    } catch (error) {
      console.error('[auctionDb/saveAuctionReport/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest('/rest/v1/auction_reports?on_conflict=report_ref', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({
          report_ref: row.report_ref,
          chassis_number: row.chassis_number,
          provider: row.provider,
          sandbox: row.sandbox,
          price_bdt: row.price_bdt,
          provider_ref: providerRef,
          full_report_fetched: fullReportFetched,
          preview: row.preview,
          report: row.report,
          created_at: createdAt,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!response.ok) {
        console.error('[auctionDb/saveAuctionReport/supabase] http', response.status);
        return false;
      }
      const rows = (await response.json()) as unknown[];
      return Array.isArray(rows) && rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/saveAuctionReport/supabase]', error);
    }
  }

  if (dbConfigured()) return false;
  memoryReports.set(row.report_ref, toReportRow(row));
  return true;
}

function normalizeReportRow(raw: Record<string, unknown>): AuctionReportRow | null {
  if (typeof raw.report_ref !== 'string' || !raw.report_ref) return null;
  const report = raw.report as AuctionReportDocument | undefined;
  const preview = raw.preview as AuctionPreview | undefined;
  if (!report || !preview) return null;
  return {
    report_ref: raw.report_ref,
    chassis_number: String(raw.chassis_number ?? ''),
    provider: String(raw.provider ?? ''),
    sandbox: Boolean(raw.sandbox),
    price_bdt: Number(raw.price_bdt ?? 0),
    paid: Boolean(raw.paid),
    paid_at: typeof raw.paid_at === 'string' ? raw.paid_at : null,
    provider_ref: typeof raw.provider_ref === 'string' ? raw.provider_ref : null,
    full_report_fetched: Boolean(raw.full_report_fetched),
    preview,
    report,
    created_at: String(raw.created_at ?? new Date().toISOString()),
  };
}

export async function getAuctionReport(reportRef: string): Promise<AuctionReportRow | null> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `SELECT report_ref, chassis_number, provider, sandbox, price_bdt, paid, paid_at, provider_ref, full_report_fetched, preview, report, created_at
         FROM auction_reports WHERE report_ref = $1 LIMIT 1`,
        [reportRef]
      );
      const raw = rows[0] as Record<string, unknown> | undefined;
      if (!raw) return null;
      return normalizeReportRow(raw);
    } catch (error) {
      console.error('[auctionDb/getAuctionReport/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_reports?report_ref=eq.${encodeURIComponent(reportRef)}&select=*&limit=1`,
        { method: 'GET' }
      );
      if (!response.ok) return null;
      const rows = (await response.json()) as Record<string, unknown>[];
      const raw = rows[0];
      if (!raw) return null;
      return normalizeReportRow(raw);
    } catch (error) {
      console.error('[auctionDb/getAuctionReport/supabase]', error);
    }
  }

  if (dbConfigured()) return null;
  return memoryReports.get(reportRef) ?? null;
}

export async function findAuctionReportByChassis(
  chassis: string
): Promise<AuctionReportRow | null> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `SELECT report_ref, chassis_number, provider, sandbox, price_bdt, paid, paid_at, provider_ref, full_report_fetched, preview, report, created_at
         FROM auction_reports WHERE chassis_number = $1 ORDER BY created_at DESC LIMIT 1`,
        [chassis]
      );
      const raw = rows[0] as Record<string, unknown> | undefined;
      if (!raw) return null;
      return normalizeReportRow(raw);
    } catch (error) {
      console.error('[auctionDb/findAuctionReportByChassis/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_reports?chassis_number=eq.${encodeURIComponent(
          chassis
        )}&select=*&order=created_at.desc&limit=1`,
        { method: 'GET' }
      );
      if (!response.ok) return null;
      const rows = (await response.json()) as Record<string, unknown>[];
      const raw = rows[0];
      if (!raw) return null;
      return normalizeReportRow(raw);
    } catch (error) {
      console.error('[auctionDb/findAuctionReportByChassis/supabase]', error);
    }
  }

  if (dbConfigured()) return null;
  let latest: AuctionReportRow | null = null;
  for (const row of memoryReports.values()) {
    if (row.chassis_number !== chassis) continue;
    if (!latest || row.created_at > latest.created_at) latest = row;
  }
  return latest;
}

type OrderInsert = {
  tran_id: string;
  report_ref: string;
  amount: number;
  status: AuctionOrderStatus;
  customer_name?: string;
  mobile?: string;
  email?: string;
  val_id?: string | null;
  gateway_status?: string | null;
};

export async function saveAuctionOrder(row: OrderInsert): Promise<boolean> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `INSERT INTO auction_orders (tran_id, report_ref, amount, status, customer_name, mobile, email, val_id, gateway_status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW(),NOW())
         ON CONFLICT (tran_id) DO UPDATE
           SET report_ref=EXCLUDED.report_ref,
               amount=EXCLUDED.amount,
               status=EXCLUDED.status,
               customer_name=EXCLUDED.customer_name,
               mobile=EXCLUDED.mobile,
               email=EXCLUDED.email,
               updated_at=NOW()
         RETURNING tran_id`,
        [
          row.tran_id,
          row.report_ref,
          row.amount,
          row.status,
          row.customer_name ?? null,
          row.mobile ?? null,
          row.email ?? null,
          row.val_id ?? null,
          row.gateway_status ?? null,
        ]
      );
      if (rows.length === 0) throw new Error('Order insert affected no rows');
      return true;
    } catch (error) {
      console.error('[auctionDb/saveAuctionOrder/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest('/rest/v1/auction_orders?on_conflict=tran_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({
          tran_id: row.tran_id,
          report_ref: row.report_ref,
          amount: row.amount,
          status: row.status,
          customer_name: row.customer_name ?? null,
          mobile: row.mobile ?? null,
          email: row.email ?? null,
          val_id: row.val_id ?? null,
          gateway_status: row.gateway_status ?? null,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!response.ok) {
        console.error('[auctionDb/saveAuctionOrder/supabase] http', response.status);
        return false;
      }
      const rows = (await response.json()) as unknown[];
      return Array.isArray(rows) && rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/saveAuctionOrder/supabase]', error);
    }
  }

  if (dbConfigured()) return false;
  memoryOrders.set(row.tran_id, { ...row, created_at: new Date().toISOString() });
  return true;
}

function normalizeOrderRow(raw: Record<string, unknown>): AuctionOrderRow | null {
  if (typeof raw.tran_id !== 'string' || !raw.tran_id) return null;
  return {
    tran_id: raw.tran_id,
    report_ref: String(raw.report_ref ?? ''),
    amount: Number(raw.amount ?? 0),
    status: (raw.status as AuctionOrderStatus) ?? 'pending',
    customer_name: typeof raw.customer_name === 'string' ? raw.customer_name : null,
    mobile: typeof raw.mobile === 'string' ? raw.mobile : null,
    email: typeof raw.email === 'string' ? raw.email : null,
    val_id: typeof raw.val_id === 'string' ? raw.val_id : null,
    gateway_status: typeof raw.gateway_status === 'string' ? raw.gateway_status : null,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : undefined,
  };
}

export async function getAuctionOrder(tranId: string): Promise<AuctionOrderRow | null> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `SELECT tran_id, report_ref, amount, status, customer_name, mobile, email, val_id, gateway_status, created_at
         FROM auction_orders WHERE tran_id = $1 LIMIT 1`,
        [tranId]
      );
      const raw = rows[0] as Record<string, unknown> | undefined;
      if (!raw) return null;
      return normalizeOrderRow(raw);
    } catch (error) {
      console.error('[auctionDb/getAuctionOrder/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_orders?tran_id=eq.${encodeURIComponent(tranId)}&select=*&limit=1`,
        { method: 'GET' }
      );
      if (!response.ok) return null;
      const rows = (await response.json()) as Record<string, unknown>[];
      const raw = rows[0];
      if (!raw) return null;
      return normalizeOrderRow(raw);
    } catch (error) {
      console.error('[auctionDb/getAuctionOrder/supabase]', error);
    }
  }

  if (dbConfigured()) return null;
  return memoryOrders.get(tranId) ?? null;
}

/**
 * Fallback for eventual consistency: the payment callback may have marked the
 * order paid before (or without) unlocking the report. The report endpoint uses
 * this to unlock a report whose order is already paid.
 */
export async function findPaidAuctionOrderByReport(
  reportRef: string
): Promise<AuctionOrderRow | null> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `SELECT tran_id, report_ref, amount, status, customer_name, mobile, email, val_id, gateway_status, created_at
         FROM auction_orders
         WHERE report_ref = $1 AND status = 'paid'
         ORDER BY updated_at DESC LIMIT 1`,
        [reportRef]
      );
      const raw = rows[0] as Record<string, unknown> | undefined;
      if (!raw) return null;
      return normalizeOrderRow(raw);
    } catch (error) {
      console.error('[auctionDb/findPaidAuctionOrderByReport/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_orders?report_ref=eq.${encodeURIComponent(
          reportRef
        )}&status=eq.paid&select=*&order=updated_at.desc&limit=1`,
        { method: 'GET' }
      );
      if (!response.ok) return null;
      const rows = (await response.json()) as Record<string, unknown>[];
      const raw = rows[0];
      if (!raw) return null;
      return normalizeOrderRow(raw);
    } catch (error) {
      console.error('[auctionDb/findPaidAuctionOrderByReport/supabase]', error);
    }
  }

  if (dbConfigured()) return null;
  for (const order of memoryOrders.values()) {
    if (order.report_ref === reportRef && order.status === 'paid') return order;
  }
  return null;
}

export async function saveAuctionFullReport(
  reportRef: string,
  report: AuctionReportDocument,
  preview: AuctionPreview
): Promise<boolean> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `UPDATE auction_reports
            SET report=$2,
                preview=$3,
                full_report_fetched=TRUE,
                updated_at=NOW()
          WHERE report_ref=$1
          RETURNING report_ref`,
        [reportRef, JSON.stringify(report), JSON.stringify(preview)]
      );
      return rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/saveAuctionFullReport/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_reports?report_ref=eq.${encodeURIComponent(reportRef)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            report,
            preview,
            full_report_fetched: true,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!response.ok) return false;
      const rows = (await response.json()) as unknown[];
      return Array.isArray(rows) && rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/saveAuctionFullReport/supabase]', error);
    }
  }

  if (dbConfigured()) return false;
  const existing = memoryReports.get(reportRef);
  if (!existing) return false;
  existing.report = report;
  existing.preview = preview;
  existing.full_report_fetched = true;
  return true;
}

async function markReportPaid(reportRef: string): Promise<boolean> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `UPDATE auction_reports SET paid=TRUE, paid_at=COALESCE(paid_at,NOW()), updated_at=NOW()
         WHERE report_ref=$1 RETURNING report_ref`,
        [reportRef]
      );
      return rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/markReportPaid/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_reports?report_ref=eq.${encodeURIComponent(reportRef)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ paid: true, paid_at: new Date().toISOString() }),
        }
      );
      if (!response.ok) return false;
      const rows = (await response.json()) as unknown[];
      return Array.isArray(rows) && rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/markReportPaid/supabase]', error);
    }
  }

  if (dbConfigured()) return false;
  const existing = memoryReports.get(reportRef);
  if (!existing) return false;
  existing.paid = true;
  existing.paid_at = existing.paid_at ?? new Date().toISOString();
  return true;
}

/**
 * Mark an auction order paid and unlock its report in one operation.
 * Returns false when the transaction is not an auction order, so the shared
 * payment handlers can call it unconditionally.
 */
export async function markAuctionOrderPaid(
  tranId: string,
  extra: { val_id?: string | null; gateway_status?: string | null } = {}
): Promise<boolean> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `WITH updated AS (
           UPDATE auction_orders
              SET status='paid',
                  val_id=COALESCE($2,val_id),
                  gateway_status=COALESCE($3,gateway_status),
                  updated_at=NOW()
            WHERE tran_id=$1
            RETURNING report_ref
         )
         UPDATE auction_reports
            SET paid=TRUE, paid_at=COALESCE(paid_at,NOW()), updated_at=NOW()
          WHERE report_ref IN (SELECT report_ref FROM updated)
          RETURNING report_ref`,
        [tranId, extra.val_id ?? null, extra.gateway_status ?? null]
      );
      return rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/markAuctionOrderPaid/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const orderResponse = await supaRequest(
        `/rest/v1/auction_orders?tran_id=eq.${encodeURIComponent(tranId)}&select=report_ref&limit=1`,
        { method: 'GET' }
      );
      if (!orderResponse.ok) return false;
      const orders = (await orderResponse.json()) as Record<string, unknown>[];
      const reportRef = typeof orders[0]?.report_ref === 'string' ? orders[0].report_ref : '';
      if (!reportRef) return false;

      const patchResponse = await supaRequest(
        `/rest/v1/auction_orders?tran_id=eq.${encodeURIComponent(tranId)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            status: 'paid',
            val_id: extra.val_id ?? null,
            gateway_status: extra.gateway_status ?? null,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!patchResponse.ok) return false;
      const patched = (await patchResponse.json()) as unknown[];
      if (!Array.isArray(patched) || patched.length === 0) return false;

      return await markReportPaid(reportRef);
    } catch (error) {
      console.error('[auctionDb/markAuctionOrderPaid/supabase]', error);
    }
  }

  if (dbConfigured()) return false;
  const order = memoryOrders.get(tranId);
  if (!order) return false;
  order.status = 'paid';
  if (extra.val_id) order.val_id = extra.val_id;
  if (extra.gateway_status) order.gateway_status = extra.gateway_status;
  return await markReportPaid(order.report_ref);
}

export async function updateAuctionOrderStatus(
  tranId: string,
  status: Exclude<AuctionOrderStatus, 'paid'>,
  extra: { val_id?: string | null; gateway_status?: string | null } = {}
): Promise<boolean> {
  if (dbEnabled()) {
    try {
      const rows = await neonQuery(
        `UPDATE auction_orders
            SET status=$2,
                val_id=COALESCE($3,val_id),
                gateway_status=COALESCE($4,gateway_status),
                updated_at=NOW()
          WHERE tran_id=$1 AND status <> 'paid'
          RETURNING tran_id`,
        [tranId, status, extra.val_id ?? null, extra.gateway_status ?? null]
      );
      return rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/updateAuctionOrderStatus/neon]', error);
    }
  }

  if (supaEnabled()) {
    try {
      const response = await supaRequest(
        `/rest/v1/auction_orders?tran_id=eq.${encodeURIComponent(tranId)}&status=neq.paid`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            status,
            val_id: extra.val_id ?? null,
            gateway_status: extra.gateway_status ?? null,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!response.ok) return false;
      const rows = (await response.json()) as unknown[];
      return Array.isArray(rows) && rows.length > 0;
    } catch (error) {
      console.error('[auctionDb/updateAuctionOrderStatus/supabase]', error);
    }
  }

  if (dbConfigured()) return false;
  const order = memoryOrders.get(tranId);
  if (!order || order.status === 'paid') return false;
  order.status = status;
  if (extra.val_id) order.val_id = extra.val_id;
  if (extra.gateway_status) order.gateway_status = extra.gateway_status;
  return true;
}
