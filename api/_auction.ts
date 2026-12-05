/**
 * Server-side auction verification domain.
 *
 * Responsibilities:
 *  - chassis validation shared by every /api/auction/* handler
 *  - deterministic sandbox report generation (clearly labelled as demo data)
 *  - a defensive adapter around the JP Sheet Business provider
 *  - the single place that decides what a preview contains versus what is paid
 *
 * Nothing in this file is bundled into the browser. The client only ever sees
 * the shapes declared in src/lib/auction.ts.
 */

export const AUCTION_PROVIDER = 'jp_sheet_business';
export const AUCTION_TEST_PROVIDER = 'jp_sheet_business_test';
export const AUCTION_SANDBOX_PROVIDER = 'sandbox';
export const AUCTION_REPORT_PRICE_BDT = 800;
export const AUCTION_REPORT_REF_PATTERN = /^[a-f0-9]{24,64}$/i;

const CHASSIS_PATTERN = /^[A-Z0-9-]{4,25}$/;

export type AuctionPreview = {
  chassis: string;
  manufacturer: string;
  model: string;
  year: string;
  /** Trim / model grade from the sheet (for example "S"). Not the auction score. */
  grade: string;
  /** Auction condition score from the sheet (for example "4.5"). */
  score?: string;
  mileageKm: number;
  auctionHouse: string;
  lotNumber: string;
  auctionDate: string;
  color: string;
  engine: string;
  transmission: string;
  bodyType: string;
  /** Auction result recorded on the sheet (for example "SOLD"). */
  result?: string;
  /** Start price in JPY, when the provider supplies it. */
  startPriceJpy?: number | null;
  /** Final / sold price in JPY, when the provider supplies it. */
  finalPriceJpy?: number | null;
  /** Number of sheet photos, when the provider reports a count. */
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

export type AuctionReportDocument = {
  reportRef: string;
  chassis: string;
  provider: string;
  sandbox: boolean;
  generatedAt: string;
  priceBdt: number;
  preview: AuctionPreview;
  /** Durable JP Sheet report id. Re-opening with ?id= does not spend a credit. */
  providerReportId?: string | null;
  /** Previous auction records returned by the provider. */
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
    /** Full-size sheet photo URLs when the provider supplies them. */
    photos?: string[];
  };
};

export type AuctionLookup =
  | { kind: 'found'; report: AuctionReportDocument }
  | { kind: 'not_found' }
  | { kind: 'invalid' }
  | { kind: 'unavailable'; message?: string };

export function normalizeChassis(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidChassis(value: string): boolean {
  if (!CHASSIS_PATTERN.test(value)) return false;
  return value.replace(/-/g, '').length >= 4;
}

export function reportPriceBdt(): number {
  const configured = Number(process.env.AUCTION_REPORT_PRICE_BDT);
  if (Number.isFinite(configured) && configured >= 50 && configured <= 100000) {
    return Math.round(configured);
  }
  return AUCTION_REPORT_PRICE_BDT;
}

/**
 * True when the process is serving a production deployment.
 *
 * Vercel sets `NODE_ENV=production` for preview deployments too, so `VERCEL_ENV`
 * is authoritative when it is present. Without it, an explicit
 * `AUCTION_DEPLOY_ENV` wins, then `NODE_ENV` (self-hosted/local/CI).
 */
export function isProductionRuntime(): boolean {
  const vercelEnv = (process.env.VERCEL_ENV || '').trim().toLowerCase();
  if (vercelEnv) return vercelEnv === 'production';

  const deployEnv = (process.env.AUCTION_DEPLOY_ENV || '').trim().toLowerCase();
  if (deployEnv) return deployEnv === 'production';

  return (process.env.NODE_ENV || '').trim().toLowerCase() === 'production';
}

/**
 * Sandbox/demo reports are allowed in local development and previews, but never
 * in production. A missing provider key in production is a configuration
 * failure, not permission to sell demo data. Set `ALLOW_AUCTION_SANDBOX=false`
 * to disable demo data outside production as well.
 */
export function auctionSandboxAllowed(): boolean {
  if (isProductionRuntime()) return false;
  return (process.env.ALLOW_AUCTION_SANDBOX || '').trim().toLowerCase() !== 'false';
}

export function isAuctionSandboxEnabled(): boolean {
  return providerConfig().mode === 'sandbox' && auctionSandboxAllowed();
}

/** Parse the provider's human-formatted mileage (for example "52 400 km"). */
export function parseMileageKm(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.round(value));
  }
  if (typeof value !== 'string' || !value.trim()) return 0;
  const lower = value.toLowerCase();
  const compact = value.replace(/[,，]/g, '').replace(/\s+/g, '');
  const match = compact.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  let km = Number(match[1]);
  if (!Number.isFinite(km)) return 0;
  // Japanese sheets sometimes express distance in 万km (10,000 km units).
  if (lower.includes('万')) km *= 10000;
  // Only convert miles when the value is explicitly not already kilometres.
  if (!lower.includes('km') && /\bmi(le|les)?\b/.test(lower)) {
    km *= 1.60934;
  }
  return Math.max(0, Math.round(km));
}

/** Format a bare engine displacement (cc) without inventing extra detail. */
export function formatEngineCc(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return `${Math.round(value).toLocaleString('en-US')} cc`;
  }
  if (typeof value === 'string' && value.trim()) {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 0) {
      return `${Math.round(numeric).toLocaleString('en-US')} cc`;
    }
    return value.trim();
  }
  return '';
}

function optionalNumber(record: JsonRecord | null, keys: string[]): number | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    const parsed = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }
  return null;
}

export function newReportRef(): string {
  const bytes = new Uint8Array(18);
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------------ *
 * Deterministic sandbox data
 * ------------------------------------------------------------------ */

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(values: readonly T[], random: () => number): T {
  return values[Math.floor(random() * values.length) % values.length];
}

type CatalogEntry = {
  prefix: string;
  manufacturer: string;
  model: string;
  engine: string;
  transmission: string;
  bodyType: string;
};

const CATALOG: CatalogEntry[] = [
  {
    prefix: 'ZVW30',
    manufacturer: 'Toyota',
    model: 'Prius S',
    engine: '1.8L hybrid (2ZR-FXE)',
    transmission: 'CVT',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'ZVW50',
    manufacturer: 'Toyota',
    model: 'Prius A',
    engine: '1.8L hybrid (2ZR-FXE)',
    transmission: 'CVT',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'NKE165',
    manufacturer: 'Toyota',
    model: 'Corolla Fielder Hybrid',
    engine: '1.5L hybrid (1NZ-FXE)',
    transmission: 'CVT',
    bodyType: 'Wagon',
  },
  {
    prefix: 'NRE210',
    manufacturer: 'Toyota',
    model: 'Corolla Sport',
    engine: '1.2L turbo (8NR-FTS)',
    transmission: 'CVT',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'GP5',
    manufacturer: 'Honda',
    model: 'Fit Hybrid',
    engine: '1.5L hybrid (LEB-H1)',
    transmission: 'DCT',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'GK5',
    manufacturer: 'Honda',
    model: 'Fit 13G',
    engine: '1.3L (L13B)',
    transmission: 'CVT',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'ZF2',
    manufacturer: 'Honda',
    model: 'Fit Shuttle',
    engine: '1.5L hybrid',
    transmission: 'CVT',
    bodyType: 'Wagon',
  },
  {
    prefix: 'ZE1',
    manufacturer: 'Nissan',
    model: 'Leaf e+',
    engine: 'Electric (EM57)',
    transmission: 'Single-speed',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'BNR34',
    manufacturer: 'Nissan',
    model: 'Skyline GT-R',
    engine: '2.6L twin-turbo (RB26DETT)',
    transmission: '6-speed manual',
    bodyType: 'Coupe',
  },
  {
    prefix: 'BL5',
    manufacturer: 'Subaru',
    model: 'Legacy B4',
    engine: '2.0L turbo (EJ20)',
    transmission: '5-speed automatic',
    bodyType: 'Sedan',
  },
  {
    prefix: 'BR9',
    manufacturer: 'Subaru',
    model: 'Legacy Touring Wagon',
    engine: '2.5L (EJ25)',
    transmission: 'CVT',
    bodyType: 'Wagon',
  },
  {
    prefix: 'CBA',
    manufacturer: 'Mazda',
    model: 'Axela Sport',
    engine: '2.0L (PE-VPS)',
    transmission: '6-speed automatic',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'DJ3',
    manufacturer: 'Mazda',
    model: 'Demio XD',
    engine: '1.5L diesel (S5-DPTS)',
    transmission: '6-speed automatic',
    bodyType: 'Hatchback',
  },
  {
    prefix: 'GRB',
    manufacturer: 'Subaru',
    model: 'Impreza WRX STI',
    engine: '2.0L turbo (EJ207)',
    transmission: '6-speed manual',
    bodyType: 'Sedan',
  },
  {
    prefix: 'AHR20',
    manufacturer: 'Toyota',
    model: 'Estima Hybrid',
    engine: '2.4L hybrid (2AZ-FXE)',
    transmission: 'CVT',
    bodyType: 'Minivan',
  },
  {
    prefix: 'ANH20',
    manufacturer: 'Toyota',
    model: 'Alphard Vellfire',
    engine: '2.4L (2AZ-FE)',
    transmission: 'CVT',
    bodyType: 'Minivan',
  },
  {
    prefix: 'S321',
    manufacturer: 'Daihatsu',
    model: 'Move Custom',
    engine: '0.66L turbo (KF)',
    transmission: 'CVT',
    bodyType: 'Kei car',
  },
  {
    prefix: 'MH34',
    manufacturer: 'Suzuki',
    model: 'Wagon R',
    engine: '0.66L (K6A)',
    transmission: 'CVT',
    bodyType: 'Kei car',
  },
];

const AUCTION_HOUSES = [
  'USS Tokyo',
  'USS Osaka',
  'USS Nagoya',
  'TAA Kanto',
  'TAA Kyushu',
  'AUCNET Tokyo',
  'CAA Tokyo',
  'JU Aichi',
] as const;

const COLORS = [
  'Pearl white',
  'Silver metallic',
  'Black mica',
  'Graphite grey',
  'Wine red',
  'Ocean blue',
  'Champagne gold',
] as const;

const DAMAGE_TEMPLATES = [
  { area: 'Front bumper', code: 'A2', note: 'Scratch and light stone chipping on the lower half.' },
  { area: 'Rear bumper', code: 'A1', note: 'Small scratch near the corner, no deformation.' },
  { area: 'Left front door', code: 'U1', note: 'Shallow dent below the crease line.' },
  { area: 'Right rear door', code: 'A2', note: 'Scuff along the trailing edge.' },
  {
    area: 'Left rear quarter',
    code: 'W2',
    note: 'Previous repair and repaint, finish matches the body.',
  },
  {
    area: 'Right front fender',
    code: 'W1',
    note: 'Repainted panel with a slight texture in the finish.',
  },
  { area: 'Bonnet', code: 'A1', note: 'Small chip reinforced with touch-up paint.' },
  { area: 'Roof', code: 'U1', note: 'Minor dent near the rear edge.' },
  { area: 'Tailgate', code: 'A2', note: 'Scratch around the licence plate recess.' },
  { area: 'Left mirror cover', code: 'A1', note: 'Scratched cover, mirror glass intact.' },
] as const;

const EQUIPMENT_POOL = [
  'Dual-zone climate control',
  'Cruise control',
  'Reversing camera',
  'LED headlights',
  'Smart key with push start',
  'Front and side airbags',
  'Bluetooth audio',
  'Power sliding doors',
  'Alloy wheels',
  'Paddle shifters',
  'Heated seats',
  'Adaptive cruise control',
  'Lane departure warning',
  'Automatic high beam',
] as const;

function catalogForChassis(chassis: string, random: () => number): CatalogEntry {
  const upper = chassis.toUpperCase();
  const matched = CATALOG.filter((entry) => upper.startsWith(entry.prefix)).sort(
    (a, b) => b.prefix.length - a.prefix.length
  )[0];
  return matched ?? pick(CATALOG, random);
}

function buildDamageNotes(random: () => number): AuctionDamageNote[] {
  const count = 2 + Math.floor(random() * 3);
  const chosen: AuctionDamageNote[] = [];
  const used = new Set<number>();
  while (chosen.length < count) {
    const index = Math.floor(random() * DAMAGE_TEMPLATES.length);
    if (used.has(index)) continue;
    used.add(index);
    chosen.push({ ...DAMAGE_TEMPLATES[index] });
  }
  return chosen;
}

function buildInspectionPoints(
  random: () => number,
  odometerVerified: boolean
): AuctionInspectionPoint[] {
  const attention =
    random() > 0.55
      ? {
          label: 'Tyre tread',
          status: 'attention' as const,
          note: 'Front tyres are close to the wear marker; budget for replacement.',
        }
      : {
          label: 'Body alignment',
          status: 'attention' as const,
          note: 'Panel gaps consistent; a light paint blend noted on one repaired panel.',
        };
  return [
    { label: 'Exterior panels', status: 'pass', note: 'No structural deformation recorded.' },
    { label: 'Interior condition', status: 'pass', note: 'Clean for age, no odour or major wear.' },
    {
      label: 'Engine bay',
      status: 'pass',
      note: 'No leaks observed during the auction inspection.',
    },
    { label: 'Underbody', status: 'pass', note: 'Surface rust on fasteners only, floors sound.' },
    {
      label: 'Odometer',
      status: odometerVerified ? 'pass' : 'attention',
      note: odometerVerified
        ? 'Reading consistent with auction-day mileage.'
        : 'Reading recorded but not formally verified.',
    },
    attention,
  ];
}

export function buildSandboxReport(
  chassis: string,
  reportRef: string,
  generatedAt: string
): AuctionReportDocument {
  const random = mulberry32(hashString(chassis));
  const entry = catalogForChassis(chassis, random);
  const year = String(2013 + Math.floor(random() * 10));
  const mileageKm = Math.round((18000 + random() * 145000) / 100) * 100;
  const gradePool = ['4.5', '4.5', '4', '4', '3.5', '5'] as const;
  const grade = pick(gradePool, random);
  const exteriorGrade = grade;
  const interiorGrade = random() > 0.6 ? 'B' : 'A';
  const auctionHouse = pick(AUCTION_HOUSES, random);
  const lotNumber = String(10000 + Math.floor(random() * 89999));
  const month = String(1 + Math.floor(random() * 12)).padStart(2, '0');
  const day = String(1 + Math.floor(random() * 27)).padStart(2, '0');
  const auctionDate = `${year}-${month}-${day}`;
  const color = pick(COLORS, random);
  const odometerVerified = random() > 0.18;
  const damageNotes = buildDamageNotes(random);
  const inspectionPoints = buildInspectionPoints(random, odometerVerified);
  const equipment: string[] = [];
  while (equipment.length < 6) {
    const item = pick(EQUIPMENT_POOL, random);
    if (!equipment.includes(item)) equipment.push(item);
  }

  const translation = damageNotes
    .map((note) => `${note.area} (${note.code}): ${note.note}`)
    .join(' ')
    .slice(0, 1200);

  const preview: AuctionPreview = {
    chassis,
    manufacturer: entry.manufacturer,
    model: entry.model,
    year,
    // Demo data keeps the two concepts separate, mirroring the live contract.
    grade: pick(['S', 'A', 'G'], random),
    score: grade,
    mileageKm,
    auctionHouse,
    lotNumber,
    auctionDate,
    color,
    engine: entry.engine,
    transmission: entry.transmission,
    bodyType: entry.bodyType,
    result: 'SOLD',
    startPriceJpy: Math.round((200000 + random() * 800000) / 1000) * 1000,
    finalPriceJpy: Math.round((600000 + random() * 2200000) / 1000) * 1000,
    photoCount: 0,
    sandbox: true,
  };

  return {
    reportRef,
    chassis,
    provider: AUCTION_SANDBOX_PROVIDER,
    sandbox: true,
    generatedAt,
    priceBdt: reportPriceBdt(),
    preview,
    sheet: {
      overallGrade: grade,
      exteriorGrade,
      interiorGrade,
      odometerVerified,
      sheetTranslation: translation,
      damageNotes,
      inspectionPoints,
      equipment,
    },
  };
}

/* ------------------------------------------------------------------ *
 * Live JP Sheet Business adapter
 * ------------------------------------------------------------------ */

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as JsonRecord;
}

function pickString(record: JsonRecord | null, keys: string[], fallback = ''): string {
  if (!record) return fallback;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 1200);
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return fallback;
}

function pickBoolean(record: JsonRecord | null, keys: string[], fallback: boolean): boolean {
  if (!record) return fallback;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
      const lower = value.toLowerCase();
      if (lower === 'true' || lower === 'yes' || lower === '1') return true;
      if (lower === 'false' || lower === 'no' || lower === '0') return false;
    }
  }
  return fallback;
}

function pickStringArray(record: JsonRecord | null, keys: string[]): string[] {
  if (!record) return [];
  for (const key of keys) {
    const value = record[key];
    if (Array.isArray(value)) {
      return value
        .map((item) => {
          if (typeof item === 'string') return item.trim();
          const inner = asRecord(item);
          if (inner) return pickString(inner, ['name', 'label', 'title', 'value']);
          return '';
        })
        .filter((item) => item.length > 0)
        .slice(0, 40);
    }
  }
  return [];
}

function pickPhotoUrls(record: JsonRecord | null): string[] {
  if (!record) return [];
  const source = record.photos ?? record.images ?? record.pictures;
  if (!Array.isArray(source)) return [];
  return source
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      const inner = asRecord(item);
      if (!inner) return '';
      return pickString(inner, ['url', 'src', 'image', 'large', 'original', 'thumb']);
    })
    .filter((item) => /^https?:\/\//i.test(item))
    .slice(0, 60);
}

function normalizeHistory(value: unknown): AuctionHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): AuctionHistoryEntry | null => {
      const inner = asRecord(item);
      if (!inner) return null;
      return {
        auctionHouse: pickString(inner, ['auction_house', 'auctionHouse', 'auction'], ''),
        auctionDate: pickString(inner, ['auction_date', 'auctionDate', 'date'], ''),
        lotNumber: pickString(inner, ['lot_number', 'lotNumber', 'lot'], ''),
        chassis: pickString(inner, ['chassis', 'chassis_number'], ''),
        result: pickString(inner, ['result', 'status'], ''),
        score: pickString(inner, ['score', 'grade'], ''),
        mileageKm: (() => {
          const mileage = inner.mileage ?? inner.mileage_km ?? inner.odometer;
          if (mileage === undefined || mileage === null || mileage === '') return null;
          return parseMileageKm(mileage);
        })(),
        startPriceJpy: optionalNumber(inner, ['start_price', 'startPrice']),
        finalPriceJpy: optionalNumber(inner, ['final_price', 'finalPrice', 'sold_price']),
      };
    })
    .filter((item): item is AuctionHistoryEntry => item !== null)
    .filter(
      (item) =>
        Boolean(
          item.auctionHouse ||
            item.auctionDate ||
            item.lotNumber ||
            item.chassis ||
            item.result ||
            item.finalPriceJpy !== null
        )
    )
    .slice(0, 30);
}

function pickDamageNotes(record: JsonRecord | null): AuctionDamageNote[] {
  if (!record) return [];
  const source = record.damageNotes ?? record.damage_notes ?? record.damage ?? record.damage_map;
  if (!Array.isArray(source)) {
    const text = pickString(record, ['damage_summary', 'damage_text', 'damage']);
    return text ? [{ area: 'Inspector summary', code: '', note: text }] : [];
  }
  return source
    .map((item): AuctionDamageNote | null => {
      if (typeof item === 'string') {
        return { area: 'Sheet note', code: '', note: item.slice(0, 400) };
      }
      const inner = asRecord(item);
      if (!inner) return null;
      return {
        area: pickString(inner, ['area', 'panel', 'location', 'part'], 'Panel'),
        code: pickString(inner, ['code', 'mark', 'damage_code'], ''),
        note: pickString(inner, ['note', 'description', 'comment', 'detail'], ''),
      };
    })
    .filter((item): item is AuctionDamageNote => item !== null)
    .slice(0, 30);
}

function pickInspectionPoints(record: JsonRecord | null): AuctionInspectionPoint[] {
  if (!record) return [];
  const source =
    record.inspectionPoints ?? record.inspection_points ?? record.inspection ?? record.checks;
  if (!Array.isArray(source)) return [];
  return source
    .map((item): AuctionInspectionPoint | null => {
      const inner = asRecord(item);
      if (!inner) return null;
      const rawStatus = pickString(inner, ['status', 'result', 'state']).toLowerCase();
      const status: AuctionInspectionStatus =
        rawStatus === 'fail' || rawStatus === 'failed' || rawStatus === 'bad'
          ? 'fail'
          : rawStatus === 'attention' || rawStatus === 'warn' || rawStatus === 'warning'
            ? 'attention'
            : 'pass';
      return {
        label: pickString(inner, ['label', 'name', 'item', 'area'], 'Inspection point'),
        status,
        note: pickString(inner, ['note', 'description', 'comment'], ''),
      };
    })
    .filter((item): item is AuctionInspectionPoint => item !== null)
    .slice(0, 30);
}

type ProviderConfig =
  | { mode: 'sandbox' }
  | { mode: 'live'; baseUrl: string; apiKey: string; testKey: boolean }
  | { mode: 'unavailable'; message: string };

function trimSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function providerConfig(): ProviderConfig {
  // Real JP Sheet Business API uses a single Bearer key (dashboard -> API & Website -> Create my API key).
  // Keep legacy JP_SHEET_BUSINESS_ID/KEY support for the earlier draft.
  const apiKey = (process.env.JP_SHEET_API_KEY || process.env.JP_SHEET_BUSINESS_KEY || '').trim();
  const legacyId = (process.env.JP_SHEET_BUSINESS_ID || '').trim();
  if (!apiKey && !legacyId) {
    if (!auctionSandboxAllowed()) {
      return {
        mode: 'unavailable',
        message:
          'Live auction provider credentials are not configured on this environment. Report sales are disabled.',
      };
    }
    return { mode: 'sandbox' };
  }
  if (!apiKey) {
    return {
      mode: 'unavailable',
      message: 'Auction provider configuration is incomplete (a Business ID is not a Bearer key).',
    };
  }

  const testKey = apiKey === 'jps_test_key';
  if (testKey && isProductionRuntime()) {
    return {
      mode: 'unavailable',
      message:
        'The public JP Sheet test key cannot be used in production. Configure a live Business API key.',
    };
  }

  const configured = (process.env.JP_SHEET_API_URL || '').trim();
  // Accept either a full endpoint (.../search) or a base (.../business/v1).
  const baseUrl = trimSlash(
    configured ? configured.replace(/\/(search|report)$/i, '') : 'https://jpsheet.com/business/v1'
  );
  return { mode: 'live', baseUrl, apiKey, testKey };
}

export function providerEnabled(): boolean {
  return providerConfig().mode === 'live';
}

export type AuctionPreviewLookup =
  | {
      kind: 'found';
      preview: AuctionPreview;
      providerRef: string | null;
      fullReport: AuctionReportDocument | null;
    }
  | { kind: 'not_found' }
  | { kind: 'invalid' }
  | { kind: 'unavailable'; message?: string; reason?: string };

export type AuctionFullReportLookup =
  | { kind: 'found'; report: AuctionReportDocument }
  | { kind: 'not_found' }
  | { kind: 'invalid' }
  | { kind: 'unavailable'; message?: string; reason?: string };

export type DecodedChassis = {
  ok: boolean;
  source: 'jpsheet-decoder';
  type?: string;
  make?: string;
  model?: string;
  year?: string;
  years?: string;
  engine?: string;
  transmission?: string;
  body?: string;
  drivetrain?: string;
  fuel?: string;
};

export async function decodeChassis(chassis: string): Promise<DecodedChassis | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://jpsheet.com/api/v1/decode?vin=${encodeURIComponent(chassis)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = asRecord(await response.json());
    if (!data || data.ok !== true) return null;
    const vehicle = asRecord(data.vehicle) ?? {};
    const vinStructure = asRecord(data.vin_structure) ?? {};

    const make = pickString(vehicle, ['make'], pickString(vinStructure, ['wmi_make'], ''));
    const model = pickString(vehicle, ['model'], pickString(vehicle, ['headline'], ''));
    const year = pickString(vehicle, ['year'], '');
    const years = pickString(vehicle, ['years'], '');
    const engine = pickString(vehicle, ['engine'], pickString(vehicle, ['engine_litres'], ''));
    const transmission = pickString(vehicle, ['transmission'], '');
    const body = pickString(vehicle, ['body'], '');
    const drivetrain = pickString(vehicle, ['drivetrain'], pickString(vehicle, ['drive'], ''));
    const fuel = pickString(vehicle, ['fuel'], '');

    return {
      ok: true,
      source: 'jpsheet-decoder',
      type: typeof data.type === 'string' ? data.type : undefined,
      make: make || undefined,
      model: model || undefined,
      year: year || years || undefined,
      years: years || undefined,
      engine: engine || undefined,
      transmission: transmission || undefined,
      body: body || undefined,
      drivetrain: drivetrain || undefined,
      fuel: fuel || undefined,
    };
  } catch (error) {
    console.error('[auction/decode] request failed', error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function mergeDecodedPreview(
  preview: AuctionPreview,
  decoded: DecodedChassis | null
): AuctionPreview {
  if (!decoded || !decoded.ok) return preview;
  const unknown = (value: string) =>
    !value ||
    value.toLowerCase() === 'unknown' ||
    value === 'Unknown make' ||
    value === 'Unknown model';
  return {
    ...preview,
    manufacturer:
      unknown(preview.manufacturer) && decoded.make ? decoded.make : preview.manufacturer,
    model: unknown(preview.model) && decoded.model ? decoded.model : preview.model,
    year: !preview.year && decoded.year ? decoded.year : preview.year,
    engine: !preview.engine && decoded.engine ? decoded.engine : preview.engine,
    transmission:
      !preview.transmission && decoded.transmission ? decoded.transmission : preview.transmission,
    bodyType: !preview.bodyType && decoded.body ? decoded.body : preview.bodyType,
  };
}

export function normalizeSearchMatch(chassis: string, match: JsonRecord): AuctionPreview {
  const photos = Array.isArray(match.photos) ? match.photos : [];
  const photoCountRaw = optionalNumber(match, ['photos', 'photo_count', 'photoCount']);
  return {
    chassis,
    manufacturer: pickString(match, ['make', 'manufacturer', 'brand'], 'Unknown make'),
    model: pickString(match, ['model', 'model_name', 'name'], 'Unknown model'),
    year: pickString(match, ['year', 'model_year'], ''),
    // The JP Sheet contract uses `grade` for the trim grade and `score` for the
    // auction condition score. Keep them separate; never substitute one for the other.
    grade: pickString(match, ['grade', 'trim', 'model_grade'], ''),
    score: pickString(match, ['score', 'auction_score', 'overall_grade'], ''),
    mileageKm: parseMileageKm(
      match.mileage ?? match.mileage_km ?? match.odometer ?? match.mileageKm
    ),
    auctionHouse: pickString(match, ['auction_house', 'auctionHouse', 'auction'], ''),
    lotNumber: pickString(match, ['lot_number', 'lotNumber', 'lot'], ''),
    auctionDate: pickString(match, ['auction_date', 'auctionDate', 'date'], ''),
    color: pickString(match, ['color', 'colour'], ''),
    engine: formatEngineCc(match.engine_cc ?? match.engine ?? match.displacement),
    transmission: pickString(match, ['transmission', 'gearbox', 'shift'], ''),
    bodyType: pickString(match, ['body_type', 'bodyType', 'body'], ''),
    result: pickString(match, ['result', 'auction_result'], ''),
    startPriceJpy: optionalNumber(match, ['start_price', 'startPrice', 'startPriceJpy']),
    finalPriceJpy: optionalNumber(match, [
      'final_price',
      'finalPrice',
      'sold_price',
      'finalPriceJpy',
    ]),
    photoCount: photoCountRaw ?? photos.length,
    sandbox: false,
  };
}

export function normalizeLiveFullReport(
  chassis: string,
  data: JsonRecord,
  reportRef: string,
  generatedAt: string,
  fallbackPreview?: AuctionPreview | null,
  options: { sandbox?: boolean; provider?: string } = {}
): AuctionReportDocument {
  const report = asRecord(data.report) ?? asRecord(data.data) ?? data;
  const merged = {
    ...(fallbackPreview ? (fallbackPreview as unknown as JsonRecord) : {}),
    ...report,
  } as JsonRecord;
  const preview = normalizeSearchMatch(chassis, merged);
  const damageNotes = pickDamageNotes(report);
  const inspectionPoints = pickInspectionPoints(report);
  const equipment = pickStringArray(report, [
    'equipment',
    'equipment_list',
    'options',
    'factory_equipment',
  ]);
  const equipmentCodes =
    equipment.length > 0
      ? equipment
      : typeof report.equipment === 'string' && report.equipment.trim()
        ? report.equipment.split(/\s+/).filter(Boolean).slice(0, 40)
        : [];
  const sheetTranslation =
    pickString(report, [
      'sheet_translation',
      'translation',
      'inspector_notes',
      'notes',
      'comment',
    ]) ||
    damageNotes
      .map((note) => `${note.area}${note.code ? ` (${note.code})` : ''}: ${note.note}`)
      .join(' ')
      .slice(0, 1200);
  const score = pickString(report, ['score', 'auction_score'], '');
  const trimGrade = pickString(report, ['grade', 'trim', 'model_grade'], '');
  const sandbox = options.sandbox === true;

  return {
    reportRef,
    chassis,
    provider: options.provider ?? (sandbox ? AUCTION_TEST_PROVIDER : AUCTION_PROVIDER),
    sandbox,
    generatedAt,
    priceBdt: reportPriceBdt(),
    providerReportId:
      pickString(data, ['report_id', 'reportId'], '') ||
      pickString(report, ['report_id', 'reportId'], '') ||
      null,
    history: normalizeHistory(data.history ?? report.history),
    preview: { ...preview, sandbox },
    sheet: {
      // `score` is the auction condition score; `grade` is the trim grade.
      overallGrade: score || trimGrade,
      exteriorGrade: pickString(report, ['exterior_grade', 'exteriorGrade'], ''),
      interiorGrade: pickString(report, ['interior_grade', 'interiorGrade'], ''),
      odometerVerified: pickBoolean(
        report,
        ['odometer_verified', 'odometerVerified', 'mileage_verified'],
        false
      ),
      sheetTranslation,
      damageNotes,
      inspectionPoints,
      equipment: equipmentCodes,
      photos: pickPhotoUrls(report),
    },
  };
}

async function providerGetJson(
  url: string,
  apiKey: string,
  timeoutMs = 15000
): Promise<{ response: Response; data: JsonRecord | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
      signal: controller.signal,
    });
    let data: JsonRecord | null = null;
    try {
      data = asRecord(await response.json());
    } catch {
      data = null;
    }
    return { response, data };
  } finally {
    clearTimeout(timeout);
  }
}

function mapProviderError(response: Response, data: JsonRecord | null): AuctionPreviewLookup {
  const code = String(data?.error || '').toLowerCase();
  if (response.status === 404 || code === 'not_found') return { kind: 'not_found' };
  if (code === 'test_only') {
    return {
      kind: 'unavailable',
      reason: 'test_only',
      message:
        'The provider test key only works with example chassis numbers. Configure a live Business API key for real lookups.',
    };
  }
  if (response.status === 400 || code === 'bad_chassis' || code === 'bad_ref')
    return { kind: 'invalid' };
  if (code === 'bad_key' || response.status === 401) {
    return {
      kind: 'unavailable',
      reason: 'bad_key',
      message: 'The auction provider rejected the configured API key. Please contact support.',
    };
  }
  if (code === 'no_credits' || response.status === 402) {
    return {
      kind: 'unavailable',
      reason: 'no_credits',
      message:
        'The auction provider account has no report credits available. Your payment is safe; please contact support.',
    };
  }
  if (code === 'not_ready') {
    return {
      kind: 'unavailable',
      reason: 'not_ready',
      message:
        'The provider is still preparing this auction sheet. Please retry in a minute; no extra payment is needed.',
    };
  }
  if (code === 'api_not_ready') {
    return {
      kind: 'unavailable',
      reason: 'api_not_ready',
      message: 'The auction provider API is not activated for this account. Please contact support.',
    };
  }
  if (code === 'blocked') {
    return {
      kind: 'unavailable',
      reason: 'blocked',
      message: 'The auction provider account is blocked. Please contact support.',
    };
  }
  if (code === 'slow_down' || code === 'daily_limit' || response.status === 429) {
    return {
      kind: 'unavailable',
      reason: 'rate_limited',
      message: 'The auction provider is rate-limiting requests. Please retry shortly.',
    };
  }
  return {
    kind: 'unavailable',
    reason: code || 'provider_error',
    message:
      response.status >= 500
        ? 'Auction records are temporarily unavailable. Please retry in a moment.'
        : 'The auction provider could not complete this request.',
  };
}

/**
 * Free existence/preview lookup. Uses JP Sheet /search (no credit).
 */
export async function lookupAuctionPreview(
  chassis: string,
  context: { reportRef: string; generatedAt: string }
): Promise<AuctionPreviewLookup> {
  const config = providerConfig();

  if (config.mode === 'sandbox') {
    if (!auctionSandboxAllowed()) {
      return {
        kind: 'unavailable',
        reason: 'sandbox_blocked',
        message: 'Demo auction reports are disabled on this environment.',
      };
    }
    if (chassis === 'TEST0000' || chassis === 'NOTFOUND') return { kind: 'not_found' };
    const report = buildSandboxReport(chassis, context.reportRef, context.generatedAt);
    return { kind: 'found', preview: report.preview, providerRef: null, fullReport: report };
  }

  if (config.mode === 'unavailable') {
    return {
      kind: 'unavailable',
      reason: 'not_configured',
      message: config.message,
    };
  }

  try {
    const url = `${config.baseUrl}/search?chassis=${encodeURIComponent(chassis)}`;
    const { response, data } = await providerGetJson(url, config.apiKey, 12000);
    if (!response.ok || !data || data.ok === false) {
      console.error('[auction/provider/search] error', response.status, data?.error);
      return mapProviderError(response, data);
    }
    if (data.found === false) return { kind: 'not_found' };
    const isTest = data.test === true;
    if (isTest && isProductionRuntime()) {
      return {
        kind: 'unavailable',
        reason: 'test_key',
        message: 'The auction provider returned test data. Live reports are required in production.',
      };
    }
    const matches = Array.isArray(data.matches) ? data.matches : [];
    const match = asRecord(matches[0]);
    if (!match) return { kind: 'not_found' };
    const preview = { ...normalizeSearchMatch(chassis, match), sandbox: isTest };
    const providerRef = pickString(match, ['ref', 'reference', 'id'], '') || null;
    return { kind: 'found', preview, providerRef, fullReport: null };
  } catch (error) {
    console.error('[auction/provider/search] request failed', error);
    return {
      kind: 'unavailable',
      reason: 'network',
      message: 'Auction records are temporarily unavailable. Please retry in a moment.',
    };
  }
}

/**
 * Paid full report fetch. Uses JP Sheet /report (1 credit). Call only after the
 * customer has paid us.
 */
export async function fetchAuctionFullReport(
  chassis: string,
  providerRef: string | null,
  context: {
    reportRef: string;
    generatedAt: string;
    preview?: AuctionPreview | null;
    /** Durable JP Sheet id. When present the report is re-opened for free. */
    providerReportId?: string | null;
  }
): Promise<AuctionFullReportLookup> {
  const config = providerConfig();

  if (config.mode === 'sandbox') {
    if (!auctionSandboxAllowed()) {
      return {
        kind: 'unavailable',
        reason: 'sandbox_blocked',
        message: 'Demo auction reports are disabled on this environment.',
      };
    }
    return {
      kind: 'found',
      report: buildSandboxReport(chassis, context.reportRef, context.generatedAt),
    };
  }
  if (config.mode === 'unavailable') {
    return {
      kind: 'unavailable',
      reason: 'not_configured',
      message: config.message,
    };
  }

  try {
    const qs = new URLSearchParams();
    if (context.providerReportId) {
      // Official free re-open path: GET /report?id=<report_id>.
      qs.set('id', context.providerReportId);
    } else {
      qs.set('chassis', chassis);
      if (providerRef) qs.set('ref', providerRef);
    }
    const url = `${config.baseUrl}/report?${qs.toString()}`;
    // Official guidance: allow at least 45 seconds for a full report.
    const { response, data } = await providerGetJson(url, config.apiKey, 45000);
    if (!response.ok || !data || data.ok === false) {
      console.error('[auction/provider/report] error', response.status, data?.error);
      return mapProviderError(response, data) as AuctionFullReportLookup;
    }
    if (data.found === false) return { kind: 'not_found' };
    const isTest = data.test === true;
    if (isTest && isProductionRuntime()) {
      return {
        kind: 'unavailable',
        reason: 'test_key',
        message: 'The auction provider returned test data. Live reports are required in production.',
      };
    }
    return {
      kind: 'found',
      report: normalizeLiveFullReport(
        chassis,
        data,
        context.reportRef,
        context.generatedAt,
        context.preview,
        {
          sandbox: isTest,
          provider: isTest ? AUCTION_TEST_PROVIDER : AUCTION_PROVIDER,
        }
      ),
    };
  } catch (error) {
    console.error('[auction/provider/report] request failed', error);
    return {
      kind: 'unavailable',
      reason: 'network',
      message: 'The auction provider could not be reached. No additional payment is needed.',
    };
  }
}

// Back-compat name used by older code paths; prefer lookupAuctionPreview/fetchAuctionFullReport.
export async function lookupAuction(
  chassis: string,
  context: { reportRef: string; generatedAt: string }
): Promise<AuctionLookup> {
  const preview = await lookupAuctionPreview(chassis, context);
  if (preview.kind !== 'found') return preview;
  if (preview.fullReport) return { kind: 'found', report: preview.fullReport };
  return {
    kind: 'unavailable',
    message:
      'Live provider requires a two-step lookup; use lookupAuctionPreview/fetchAuctionFullReport.',
  };
}
