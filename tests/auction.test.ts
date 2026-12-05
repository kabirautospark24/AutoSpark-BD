import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AUCTION_REPORT_REF_PATTERN,
  AUCTION_TEST_PROVIDER,
  auctionSandboxAllowed,
  buildSandboxReport,
  fetchAuctionFullReport,
  formatEngineCc,
  isProductionRuntime,
  isValidChassis,
  lookupAuctionPreview,
  newReportRef,
  normalizeChassis,
  normalizeLiveFullReport,
  normalizeSearchMatch,
  parseMileageKm,
  reportPriceBdt,
} from '../api/_auction';

describe('chassis validation', () => {
  it('normalises case and surrounding whitespace', () => {
    expect(normalizeChassis('  zvw30-1234567  ')).toBe('ZVW30-1234567');
    expect(normalizeChassis('nh 123')).toBe('NH123');
  });

  it('accepts realistic chassis numbers', () => {
    expect(isValidChassis('ZVW30-1234567')).toBe(true);
    expect(isValidChassis('NKE165-1234567')).toBe(true);
    expect(isValidChassis('GK5-1234567')).toBe(true);
  });

  it('rejects short or malformed values', () => {
    expect(isValidChassis('ABC')).toBe(false);
    expect(isValidChassis('ZVW30 123')).toBe(false);
    expect(isValidChassis('ZVW30_123')).toBe(false);
    expect(isValidChassis('')).toBe(false);
  });
});

describe('sandbox report', () => {
  const ref = 'a'.repeat(32);
  const generatedAt = '2026-12-05T00:00:00.000Z';

  it('is deterministic for the same chassis and reference', () => {
    const first = buildSandboxReport('ZVW30-1234567', ref, generatedAt);
    const second = buildSandboxReport('ZVW30-1234567', ref, generatedAt);
    expect(second).toEqual(first);
  });

  it('labels itself as demo data and carries the report reference', () => {
    const report = buildSandboxReport('ZVW30-1234567', ref, generatedAt);
    expect(report.sandbox).toBe(true);
    expect(report.provider).toBe('sandbox');
    expect(report.reportRef).toBe(ref);
    expect(report.preview.sandbox).toBe(true);
    expect(report.chassis).toBe('ZVW30-1234567');
  });

  it('produces a usable sheet', () => {
    const report = buildSandboxReport('NKE165-1234567', ref, generatedAt);
    expect(report.sheet.overallGrade).toMatch(/^\d(\.\d)?$/);
    expect(report.sheet.damageNotes.length).toBeGreaterThan(0);
    expect(report.sheet.inspectionPoints.length).toBeGreaterThan(0);
    expect(report.sheet.equipment.length).toBeGreaterThan(0);
    expect(report.sheet.sheetTranslation.length).toBeGreaterThan(0);
  });
});

describe('report references', () => {
  it('generates a reference accepted by the shared pattern', () => {
    const ref = newReportRef();
    expect(ref).toHaveLength(36);
    expect(AUCTION_REPORT_REF_PATTERN.test(ref)).toBe(true);
  });

  it('rejects references that are too short or not hex', () => {
    expect(AUCTION_REPORT_REF_PATTERN.test('abc')).toBe(false);
    expect(AUCTION_REPORT_REF_PATTERN.test('z'.repeat(36))).toBe(false);
  });
});

describe('report pricing', () => {
  afterEach(() => {
    delete process.env.AUCTION_REPORT_PRICE_BDT;
  });

  it('falls back to 800 BDT', () => {
    delete process.env.AUCTION_REPORT_PRICE_BDT;
    expect(reportPriceBdt()).toBe(800);
  });

  it('honours a configured price', () => {
    process.env.AUCTION_REPORT_PRICE_BDT = '750';
    expect(reportPriceBdt()).toBe(750);
  });

  it('ignores values outside the allowed range', () => {
    process.env.AUCTION_REPORT_PRICE_BDT = '5';
    expect(reportPriceBdt()).toBe(800);
    process.env.AUCTION_REPORT_PRICE_BDT = 'not-a-number';
    expect(reportPriceBdt()).toBe(800);
  });
});

describe('provider field parsing', () => {
  it('parses space/comma formatted mileage strings', () => {
    expect(parseMileageKm('52 400 km')).toBe(52400);
    expect(parseMileageKm('52,400 km')).toBe(52400);
    expect(parseMileageKm('3.5万km')).toBe(35000);
    expect(parseMileageKm(18000)).toBe(18000);
    expect(parseMileageKm('')).toBe(0);
    expect(parseMileageKm('unknown')).toBe(0);
  });

  it('formats engine displacement without inventing detail', () => {
    expect(formatEngineCc(1500)).toBe('1,500 cc');
    expect(formatEngineCc('1490')).toBe('1,490 cc');
    expect(formatEngineCc('')).toBe('');
    expect(formatEngineCc('electric')).toBe('electric');
  });
});

describe('JP Sheet search mapping', () => {
  it('keeps the trim grade and auction score separate and parses the preview', () => {
    const preview = normalizeSearchMatch('ZVW30-1234567', {
      make: 'Toyota',
      model: 'Prius',
      year: 2015,
      grade: 'S',
      score: '4.5',
      mileage: '52 400 km',
      engine_cc: 1800,
      transmission: 'AT',
      color: 'Pearl',
      result: 'SOLD',
      start_price: 800000,
      final_price: 1350000,
      photos: ['https://cdn.example/1.jpg', 'https://cdn.example/2.jpg'],
    });

    expect(preview).toMatchObject({
      chassis: 'ZVW30-1234567',
      manufacturer: 'Toyota',
      model: 'Prius',
      year: '2015',
      grade: 'S',
      score: '4.5',
      mileageKm: 52400,
      engine: '1,800 cc',
      transmission: 'AT',
      color: 'Pearl',
      result: 'SOLD',
      startPriceJpy: 800000,
      finalPriceJpy: 1350000,
      photoCount: 2,
      sandbox: false,
    });
  });
});

describe('JP Sheet full report mapping', () => {
  it('uses the auction score for the overall grade, keeps history and report id', () => {
    const report = normalizeLiveFullReport(
      'ZVW30-1234567',
      {
        ok: true,
        report_id: 'rep-123',
        report: {
          chassis: 'ZVW30-1234567',
          grade: 'S',
          score: 4.5,
          mileage: '52 400 km',
          equipment: 'AAC PS PW AW NAVI',
          inspector_notes: 'Minor scratches on the front bumper.',
          photos: ['https://cdn.example/1.jpg'],
          exterior_grade: 'A',
          interior_grade: 'B',
          odometer_verified: true,
        },
        history: [
          {
            auction_house: 'USS Tokyo',
            auction_date: '2024-03-01',
            lot_number: '1234',
            score: '4',
            mileage: '61 000 km',
            final_price: 900000,
          },
        ],
      },
      'b'.repeat(36),
      '2026-12-05T00:00:00.000Z'
    );

    expect(report.providerReportId).toBe('rep-123');
    expect(report.sheet.overallGrade).toBe('4.5');
    expect(report.preview.grade).toBe('S');
    expect(report.preview.mileageKm).toBe(52400);
    expect(report.sheet.exteriorGrade).toBe('A');
    expect(report.sheet.interiorGrade).toBe('B');
    expect(report.sheet.odometerVerified).toBe(true);
    expect(report.sheet.equipment).toEqual(['AAC', 'PS', 'PW', 'AW', 'NAVI']);
    expect(report.sheet.sheetTranslation).toContain('Minor scratches');
    expect(report.sheet.photos).toEqual(['https://cdn.example/1.jpg']);
    expect(report.history).toHaveLength(1);
    expect(report.history?.[0]).toMatchObject({
      auctionHouse: 'USS Tokyo',
      score: '4',
      mileageKm: 61000,
      finalPriceJpy: 900000,
    });
  });
});

describe('provider runtime guards', () => {
  const saved = { ...process.env };

  afterEach(() => {
    process.env = { ...saved };
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('disables sandbox data in production when no key is configured', async () => {
    process.env.NODE_ENV = 'production';
    delete process.env.VERCEL_ENV;
    delete process.env.AUCTION_DEPLOY_ENV;
    delete process.env.ALLOW_AUCTION_SANDBOX;
    delete process.env.JP_SHEET_API_KEY;
    delete process.env.JP_SHEET_BUSINESS_KEY;
    delete process.env.JP_SHEET_BUSINESS_ID;

    expect(auctionSandboxAllowed()).toBe(false);
    const result = await lookupAuctionPreview('ZVW30-1234567', {
      reportRef: 'c'.repeat(36),
      generatedAt: '2026-12-05T00:00:00.000Z',
    });
    expect(result.kind).toBe('unavailable');
    if (result.kind === 'unavailable') expect(result.reason).toBe('not_configured');
  });

  it('treats a Vercel preview as non-production even when NODE_ENV is production', () => {
    process.env.VERCEL_ENV = 'preview';
    process.env.NODE_ENV = 'production';
    delete process.env.AUCTION_DEPLOY_ENV;
    delete process.env.ALLOW_AUCTION_SANDBOX;

    expect(isProductionRuntime()).toBe(false);
    expect(auctionSandboxAllowed()).toBe(true);
  });

  it('lets ALLOW_AUCTION_SANDBOX=false disable demo data outside production', () => {
    process.env.NODE_ENV = 'test';
    delete process.env.VERCEL_ENV;
    delete process.env.AUCTION_DEPLOY_ENV;
    process.env.ALLOW_AUCTION_SANDBOX = 'false';

    expect(isProductionRuntime()).toBe(false);
    expect(auctionSandboxAllowed()).toBe(false);
  });

  it('never allows sandbox in production even with ALLOW_AUCTION_SANDBOX=true', () => {
    process.env.VERCEL_ENV = 'production';
    process.env.NODE_ENV = 'production';
    process.env.AUCTION_DEPLOY_ENV = 'production';
    process.env.ALLOW_AUCTION_SANDBOX = 'true';

    expect(isProductionRuntime()).toBe(true);
    expect(auctionSandboxAllowed()).toBe(false);
  });

  it('rejects provider test data in production even with a live key', async () => {
    process.env.NODE_ENV = 'production';
    process.env.JP_SHEET_API_KEY = 'live_key';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          test: true,
          found: true,
          matches: [{ ref: 'x', make: 'Toyota', model: 'Prius' }],
        }),
      }))
    );

    const result = await lookupAuctionPreview('ZVW30-1234567', {
      reportRef: 'd'.repeat(36),
      generatedAt: '2026-12-05T00:00:00.000Z',
    });
    expect(result.kind).toBe('unavailable');
    if (result.kind === 'unavailable') expect(result.reason).toBe('test_key');
  });

  it('re-opens a report by durable id instead of re-running the paid lookup', async () => {
    process.env.NODE_ENV = 'test';
    process.env.JP_SHEET_API_KEY = 'live_key';
    const fetchMock = vi.fn(async (_url: string | URL | Request) => ({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        test: false,
        found: true,
        report_id: 'rep-999',
        report: { chassis: 'ZVW30-1234567', score: '4.5', mileage: '52 400 km' },
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchAuctionFullReport('ZVW30-1234567', 'ref-1', {
      reportRef: 'e'.repeat(36),
      generatedAt: '2026-12-05T00:00:00.000Z',
      providerReportId: 'rep-999',
    });

    expect(result.kind).toBe('found');
    const called = String(fetchMock.mock.calls[0]?.[0]);
    expect(called).toContain('id=rep-999');
    expect(called).not.toContain('chassis=');
  });

  it('labels test-key reports as test data, never as live', async () => {
    process.env.NODE_ENV = 'test';
    process.env.JP_SHEET_API_KEY = 'jps_test_key';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          test: true,
          found: true,
          report_id: 'rep-test',
          report: { chassis: 'TEST1-0000001', grade: 'S', score: '4.5' },
        }),
      }))
    );

    const result = await fetchAuctionFullReport('TEST1-0000001', null, {
      reportRef: 'f'.repeat(36),
      generatedAt: '2026-12-05T00:00:00.000Z',
    });
    expect(result.kind).toBe('found');
    if (result.kind === 'found') {
      expect(result.report.sandbox).toBe(true);
      expect(result.report.provider).toBe(AUCTION_TEST_PROVIDER);
    }
  });
});
