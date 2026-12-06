import type { Language } from '../types';
import type { DecodedVehicle } from './decoder';
import { formatNumber, formatPrice } from '../utils/format';

/** Everything a buyer sees before paying. Deliberately contains no sheet detail. */
export type AuctionReportPreview = {
  chassis: string;
  manufacturer: string;
  model: string;
  year: string;
  /** Trim / model grade (for example "S"). Not the auction condition score. */
  grade: string;
  /** Auction condition score (for example "4.5"). */
  score?: string;
  mileageKm: number;
  auctionHouse: string;
  lotNumber: string;
  auctionDate: string;
  color: string;
  engine: string;
  transmission: string;
  bodyType: string;
  result?: string;
  startPriceJpy?: number | null;
  finalPriceJpy?: number | null;
  photoCount?: number;
  sandbox: boolean;
};

export type AuctionHistoryEntry = {
  auctionHouse: string;
  auctionDate: string;
  lotNumber: string;
  chassis: string;
  result: string;
  score: string;
  mileageKm: number | null;
  startPriceJpy: number | null;
  finalPriceJpy: number | null;
};

export type AuctionDamageNote = {
  area: string;
  code: string;
  note: string;
};

export type AuctionInspectionStatus = 'pass' | 'attention' | 'fail';

export type AuctionInspectionPoint = {
  label: string;
  status: AuctionInspectionStatus;
  note: string;
};

/** The paid document. Only returned by the API once the report is unlocked. */
export type AuctionReportDocument = {
  reportRef: string;
  chassis: string;
  provider: string;
  sandbox: boolean;
  generatedAt: string;
  priceBdt: number;
  preview: AuctionReportPreview;
  providerReportId?: string | null;
  history?: AuctionHistoryEntry[];
  sheet: {
    overallGrade: string;
    exteriorGrade: string;
    interiorGrade: string;
    odometerVerified: boolean;
    sheetTranslation: string;
    damageNotes: AuctionDamageNote[];
    inspectionPoints: AuctionInspectionPoint[];
    equipment: string[];
    photos?: string[];
  };
};

export type AuctionIntelligenceStatus = {
  provider: 'carapis';
  status:
    | 'disabled'
    | 'not_configured'
    | 'unavailable'
    | 'unauthorized'
    | 'forbidden'
    | 'not_found'
    | 'rate_limited'
    | 'error'
    | 'ok';
  message: string | null;
};

export type AuctionSearchSuccess = {
  ok: true;
  found: true;
  sandbox: boolean;
  provider: string;
  reportRef: string;
  priceBdt: number;
  preview: AuctionReportPreview;
  /** True when this chassis already has an unlocked report. */
  paid?: boolean;
  /** Free model-level decode from the JP Sheet decoder API. */
  decoded?: DecodedVehicle;
  /** Additive: CARAPIS intelligence status (never auction-sheet data). */
  intelligence?: AuctionIntelligenceStatus;
};

/**
 * The decoder recognised the chassis/VIN, but no Japanese auction record was
 * available. This is a successful decode, not a failed search.
 */
export type AuctionDecodeOnlySuccess = {
  ok: true;
  found: false;
  auctionStatus: 'not_found' | 'unavailable';
  decoded: DecodedVehicle;
  message?: string;
};

export type AuctionFailureCode =
  'invalid' | 'not_found' | 'provider_unavailable' | 'rate_limited' | 'error';

export type AuctionSearchFailure = {
  ok: false;
  code: AuctionFailureCode;
  message: string;
};

export type AuctionSearchResponse =
  AuctionSearchSuccess | AuctionDecodeOnlySuccess | AuctionSearchFailure;

export type AuctionReportSuccess = {
  ok: true;
  reportRef: string;
  paid: boolean;
  sandbox: boolean;
  provider: string;
  priceBdt: number;
  generatedAt: string;
  preview: AuctionReportPreview;
  report?: AuctionReportDocument;
  lockedSections: string[];
};

export type AuctionReportResponse =
  | AuctionReportSuccess
  | {
      ok: false;
      code: string;
      message: string;
    };

export type AuctionPurchaseResponse =
  | {
      ok: true;
      alreadyPaid?: boolean;
      gatewayUrl?: string;
      tranId?: string;
      amount?: number;
      message?: string;
    }
  | {
      ok: false;
      code: string;
      message: string;
    };

export const AUCTION_REPORT_PATH = '/auction-verification';
export const AUCTION_REPORT_RETURN_KEY = 'auctionReportReturn';

export function reportPath(reportRef: string): string {
  return `${AUCTION_REPORT_PATH}/report/${encodeURIComponent(reportRef)}`;
}

export function formatMileage(km: number, language: Language): string {
  return `${formatNumber(Math.max(0, Math.round(km)), language)} km`;
}

export function formatAuctionPrice(amount: number, language: Language): string {
  return formatPrice(amount, language);
}

/** Format a provider-supplied JPY amount. Never used for the BDT report price. */
export function formatJpy(amount: number, language: Language): string {
  return `¥${formatNumber(Math.max(0, Math.round(amount)), language)}`;
}

export function gradeTone(grade: string): 'strong' | 'good' | 'average' | 'unknown' {
  const value = Number.parseFloat(grade);
  if (!Number.isFinite(value)) return 'unknown';
  if (value >= 4.5) return 'strong';
  if (value >= 4) return 'good';
  if (value > 0) return 'average';
  return 'unknown';
}
