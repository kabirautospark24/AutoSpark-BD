import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildSandboxReport, newReportRef } from '../api/_auction';
import {
  claimAuctionReportFetch,
  findAuctionReportByChassis,
  getAuctionReport,
  recordAuctionReportFetchFailure,
  saveAuctionFullReport,
  saveAuctionReport,
} from '../api/_auctionDb';

describe('auction report credit safety (in-memory store)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.DATABASE_URL;
    delete process.env.NEON_DATABASE_URL;
    delete process.env.SUPABASE_URL;
    delete process.env.VITE_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_ANON_KEY;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  async function seed(chassis: string) {
    const reportRef = newReportRef();
    const report = buildSandboxReport(chassis, reportRef, '2026-12-05T00:00:00.000Z');
    const saved = await saveAuctionReport({
      report_ref: reportRef,
      chassis_number: chassis,
      provider: report.provider,
      sandbox: true,
      price_bdt: report.priceBdt,
      preview: report.preview,
      report,
    });
    expect(saved).toBe(true);
    return { reportRef, report };
  }

  it('persists the provider report id and preview', async () => {
    const chassis = `TEST-A-${Date.now()}`;
    const { reportRef } = await seed(chassis);
    const row = await getAuctionReport(reportRef);
    expect(row).not.toBeNull();
    expect(row?.chassis_number).toBe(chassis);
    expect(row?.full_report_fetched).toBe(false);
  });

  it('can exclude sandbox reports from live chassis reuse', async () => {
    const chassis = `TEST-B-${Date.now()}`;
    const { reportRef } = await seed(chassis);

    const withSandbox = await findAuctionReportByChassis(chassis, { includeSandbox: true });
    expect(withSandbox?.report_ref).toBe(reportRef);

    const liveOnly = await findAuctionReportByChassis(chassis, { includeSandbox: false });
    expect(liveOnly).toBeNull();
  });

  it('prefers a live report over a newer sandbox report for the same chassis', async () => {
    const chassis = `TEST-F-${Date.now()}`;

    const sandboxRef = newReportRef();
    const sandboxReport = buildSandboxReport(chassis, sandboxRef, '2026-12-06T00:00:00.000Z');
    await saveAuctionReport({
      report_ref: sandboxRef,
      chassis_number: chassis,
      provider: sandboxReport.provider,
      sandbox: true,
      price_bdt: sandboxReport.priceBdt,
      preview: sandboxReport.preview,
      report: sandboxReport,
      created_at: '2026-12-06T00:00:00.000Z',
    });

    const liveRef = newReportRef();
    const liveReport = {
      ...buildSandboxReport(chassis, liveRef, '2026-12-05T00:00:00.000Z'),
      provider: 'jp_sheet_business',
      sandbox: false,
    };
    liveReport.preview = { ...liveReport.preview, sandbox: false };
    await saveAuctionReport({
      report_ref: liveRef,
      chassis_number: chassis,
      provider: liveReport.provider,
      sandbox: false,
      price_bdt: liveReport.priceBdt,
      preview: liveReport.preview,
      report: liveReport,
      created_at: '2026-12-05T00:00:00.000Z',
    });

    const found = await findAuctionReportByChassis(chassis, { includeSandbox: true });
    expect(found?.report_ref).toBe(liveRef);

    const liveOnly = await findAuctionReportByChassis(chassis, { includeSandbox: false });
    expect(liveOnly?.report_ref).toBe(liveRef);
  });

  it('claims one paid fetch and blocks reloads inside the cooldown', async () => {
    const chassis = `TEST-C-${Date.now()}`;
    const { reportRef } = await seed(chassis);

    expect(await claimAuctionReportFetch(reportRef, 120)).toBe(true);
    expect(await claimAuctionReportFetch(reportRef, 120)).toBe(false);

    // A cooldown of 0 lets a retry through without waiting.
    expect(await claimAuctionReportFetch(reportRef, 0)).toBe(true);
  });

  it('never claims another paid fetch after the report is stored', async () => {
    const chassis = `TEST-D-${Date.now()}`;
    const { reportRef, report } = await seed(chassis);

    expect(await claimAuctionReportFetch(reportRef, 0)).toBe(true);
    expect(await saveAuctionFullReport(reportRef, report, report.preview)).toBe(true);

    expect(await claimAuctionReportFetch(reportRef, 0)).toBe(false);
    const row = await getAuctionReport(reportRef);
    expect(row?.full_report_fetched).toBe(true);
  });

  it('records a fetch failure without clearing the report', async () => {
    const chassis = `TEST-E-${Date.now()}`;
    const { reportRef } = await seed(chassis);

    await recordAuctionReportFetchFailure(reportRef, 'provider timeout');
    const row = await getAuctionReport(reportRef);
    expect(row?.full_report_error).toBe('provider timeout');
    expect(row?.full_report_fetched).toBe(false);
  });
});
