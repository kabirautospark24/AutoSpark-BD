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
export const AUCTION_SANDBOX_PROVIDER = 'sandbox';
export const AUCTION_REPORT_PRICE_BDT = 800;
export const AUCTION_REPORT_REF_PATTERN = /^[a-f0-9]{24,64}$/i;

const CHASSIS_PATTERN = /^[A-Z0-9-]{4,25}$/;

export type AuctionPreview = {
  chassis: string;
  manufacturer: string;
  model: string;
  year: string;
  grade: string;
  mileageKm: number;
  auctionHouse: string;
  lotNumber: string;
  auctionDate: string;
  color: string;
  engine: string;
  transmission: string;
  bodyType: string;
  sandbox: boolean;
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
  sheet: {
    overallGrade: string;
    exteriorGrade: string;
    interiorGrade: string;
    odometerVerified: boolean;
    sheetTranslation: string;
    damageNotes: AuctionDamageNote[];
    inspectionPoints: AuctionInspectionPoint[];
    equipment: string[];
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
    grade,
    mileageKm,
    auctionHouse,
    lotNumber,
    auctionDate,
    color,
    engine: entry.engine,
    transmission: entry.transmission,
    bodyType: entry.bodyType,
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

function pickNumber(record: JsonRecord | null, keys: string[], fallback: number): number {
  if (!record) return fallback;
  for (const key of keys) {
    const value = record[key];
    const parsed = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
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
  { mode: 'sandbox' } | { mode: 'live'; baseUrl: string; apiKey: string } | { mode: 'unavailable' };

function trimSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function providerConfig(): ProviderConfig {
  // Real JP Sheet Business API uses a single Bearer key (dashboard -> API & Website -> Create my API key).
  // Keep legacy JP_SHEET_BUSINESS_ID/KEY support for the earlier draft.
  const apiKey = (process.env.JP_SHEET_API_KEY || process.env.JP_SHEET_BUSINESS_KEY || '').trim();
  const legacyId = (process.env.JP_SHEET_BUSINESS_ID || '').trim();
  if (!apiKey && !legacyId) return { mode: 'sandbox' };
  if (!apiKey) return { mode: 'unavailable' };

  const configured = (process.env.JP_SHEET_API_URL || '').trim();
  // Accept either a full endpoint (.../search) or a base (.../business/v1).
  const baseUrl = trimSlash(
    configured ? configured.replace(/\/(search|report)$/i, '') : 'https://jpsheet.com/business/v1'
  );
  return { mode: 'live', baseUrl, apiKey };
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
  | { kind: 'unavailable'; message?: string };

export type AuctionFullReportLookup =
  | { kind: 'found'; report: AuctionReportDocument }
  | { kind: 'not_found' }
  | { kind: 'invalid' }
  | { kind: 'unavailable'; message?: string };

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

function normalizeSearchMatch(chassis: string, match: JsonRecord): AuctionPreview {
  return {
    chassis,
    manufacturer: pickString(match, ['make', 'manufacturer', 'brand'], 'Unknown make'),
    model: pickString(match, ['model', 'model_name', 'name'], 'Unknown model'),
    year: pickString(match, ['year', 'model_year'], ''),
    grade: pickString(match, ['grade', 'score', 'auction_grade'], ''),
    mileageKm: Math.max(0, Math.round(pickNumber(match, ['mileage_km', 'mileage', 'odometer'], 0))),
    auctionHouse: pickString(match, ['auction_house', 'auctionHouse', 'auction'], ''),
    lotNumber: pickString(match, ['lot_number', 'lotNumber', 'lot'], ''),
    auctionDate: pickString(match, ['auction_date', 'auctionDate', 'date'], ''),
    color: pickString(match, ['color', 'colour'], ''),
    engine: pickString(match, ['engine', 'engine_cc', 'displacement'], ''),
    transmission: pickString(match, ['transmission', 'gearbox', 'shift'], ''),
    bodyType: pickString(match, ['body_type', 'bodyType', 'body'], ''),
    sandbox: false,
  };
}

function normalizeLiveFullReport(
  chassis: string,
  data: JsonRecord,
  reportRef: string,
  generatedAt: string,
  fallbackPreview?: AuctionPreview | null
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

  return {
    reportRef,
    chassis,
    provider: AUCTION_PROVIDER,
    sandbox: false,
    generatedAt,
    priceBdt: reportPriceBdt(),
    preview: { ...preview, sandbox: false },
    sheet: {
      overallGrade: pickString(report, ['score', 'grade', 'overall_grade'], preview.grade),
      exteriorGrade: pickString(report, ['exterior_grade', 'exteriorGrade'], preview.grade),
      interiorGrade: pickString(report, ['interior_grade', 'interiorGrade'], ''),
      odometerVerified: pickBoolean(
        report,
        ['odometer_verified', 'odometerVerified', 'mileage_verified'],
        true
      ),
      sheetTranslation,
      damageNotes,
      inspectionPoints,
      equipment:
        equipment.length > 0
          ? equipment
          : typeof report.equipment === 'string' && report.equipment.trim()
            ? report.equipment.split(/\s+/).slice(0, 40)
            : [],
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
  if (response.status === 404 || code === 'not_found' || code === 'test_only')
    return { kind: 'not_found' };
  if (response.status === 400 || code === 'bad_chassis' || code === 'bad_ref')
    return { kind: 'invalid' };
  if (
    code === 'no_credits' ||
    code === 'not_ready' ||
    code === 'api_not_ready' ||
    code === 'blocked'
  ) {
    return {
      kind: 'unavailable',
      message: 'Auction provider is not ready for live lookups on this account.',
    };
  }
  return { kind: 'unavailable' };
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
    if (chassis === 'TEST0000' || chassis === 'NOTFOUND') return { kind: 'not_found' };
    const report = buildSandboxReport(chassis, context.reportRef, context.generatedAt);
    return { kind: 'found', preview: report.preview, providerRef: null, fullReport: report };
  }

  if (config.mode === 'unavailable') {
    return {
      kind: 'unavailable',
      message: 'Auction provider configuration is incomplete on this environment.',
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
    const matches = Array.isArray(data.matches) ? data.matches : [];
    const match = asRecord(matches[0]);
    if (!match) return { kind: 'not_found' };
    const preview = normalizeSearchMatch(chassis, match);
    const providerRef = pickString(match, ['ref', 'reference', 'id'], '') || null;
    return { kind: 'found', preview, providerRef, fullReport: null };
  } catch (error) {
    console.error('[auction/provider/search] request failed', error);
    return { kind: 'unavailable' };
  }
}

/**
 * Paid full report fetch. Uses JP Sheet /report (1 credit). Call only after the
 * customer has paid us.
 */
export async function fetchAuctionFullReport(
  chassis: string,
  providerRef: string | null,
  context: { reportRef: string; generatedAt: string; preview?: AuctionPreview | null }
): Promise<AuctionFullReportLookup> {
  const config = providerConfig();

  if (config.mode === 'sandbox') {
    return {
      kind: 'found',
      report: buildSandboxReport(chassis, context.reportRef, context.generatedAt),
    };
  }
  if (config.mode === 'unavailable') {
    return {
      kind: 'unavailable',
      message: 'Auction provider configuration is incomplete on this environment.',
    };
  }

  try {
    const qs = new URLSearchParams({ chassis });
    if (providerRef) qs.set('ref', providerRef);
    const url = `${config.baseUrl}/report?${qs.toString()}`;
    const { response, data } = await providerGetJson(url, config.apiKey, 45000);
    if (!response.ok || !data || data.ok === false) {
      console.error('[auction/provider/report] error', response.status, data?.error);
      return mapProviderError(response, data) as AuctionFullReportLookup;
    }
    if (data.found === false) return { kind: 'not_found' };
    return {
      kind: 'found',
      report: normalizeLiveFullReport(
        chassis,
        data,
        context.reportRef,
        context.generatedAt,
        context.preview
      ),
    };
  } catch (error) {
    console.error('[auction/provider/report] request failed', error);
    return { kind: 'unavailable' };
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
