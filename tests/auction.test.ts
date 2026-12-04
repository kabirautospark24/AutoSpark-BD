import { afterEach, describe, expect, it } from 'vitest';
import {
  AUCTION_REPORT_REF_PATTERN,
  buildSandboxReport,
  isValidChassis,
  newReportRef,
  normalizeChassis,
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
