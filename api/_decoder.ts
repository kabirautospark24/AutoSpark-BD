/**
 * JP Sheet chassis / VIN decoder adapter.
 *
 * The decoder API is free, keyless and CORS-enabled:
 *   GET https://jpsheet.com/api/v1/decode?vin=<17-char VIN or JDM chassis>
 *
 * It describes the vehicle model (make, model, year, engine, body, factory)
 * and, for Japanese chassis codes, the JDM generation. It does NOT describe a
 * specific car's auction history, accident record or mileage. The UI must keep
 * that distinction explicit.
 *
 * This module is server-only. It never exposes a key because there isn't one,
 * but it does keep the upstream URL and error mapping in one place.
 */

type JsonRecord = Record<string, unknown>;

const DEFAULT_DECODER_URL = 'https://jpsheet.com/api/v1/decode';
const REQUEST_TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 300;

export type DecodedVehicleType = 'vin' | 'jdm_chassis' | 'unknown';

export type DecodedVehicle = {
  ok: true;
  input: string;
  type: DecodedVehicleType;
  headline: string;
  make: string;
  model: string;
  year: string;
  years: string;
  chassisCode: string;
  serial: string;
  series: string;
  trim: string;
  generation: string;
  body: string;
  doors: string;
  engine: string;
  engineLitres: string;
  cylinders: string;
  horsepower: string;
  power: string;
  fuel: string;
  transmission: string;
  drive: string;
  manufacturer: string;
  plantCity: string;
  plantCountry: string;
  wmi: string;
  wmiMake: string;
  wmiCountry: string;
  vds: string;
  checkDigit: string;
  yearCode: string;
  plantCode: string;
  source: string;
  attribution: string;
  cached: boolean;
  note: string;
};

export type DecodeLookup =
  | { kind: 'found'; decoded: DecodedVehicle }
  | { kind: 'not_found' }
  | { kind: 'invalid'; message: string }
  | { kind: 'rate_limited'; message: string; retryAfterSeconds?: number }
  | { kind: 'unavailable'; message?: string };

function asRecord(value: unknown): JsonRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as JsonRecord;
}

function pickString(record: JsonRecord | null, keys: string[], fallback = ''): string {
  if (!record) return fallback;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 400);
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

function decoderEndpoint(): string {
  const configured = (process.env.JP_SHEET_DECODER_URL || '').trim();
  if (!configured) return DEFAULT_DECODER_URL;
  return configured.replace(/\/+$/, '');
}

function retryAfterSeconds(response: Response): number | undefined {
  const raw = response.headers?.get?.('retry-after');
  if (!raw) return undefined;
  const numeric = Number(raw);
  if (Number.isFinite(numeric) && numeric > 0) return Math.ceil(numeric);
  const date = Date.parse(raw);
  if (Number.isFinite(date)) return Math.max(1, Math.ceil((date - Date.now()) / 1000));
  return undefined;
}

async function readJson(response: Response): Promise<JsonRecord | null> {
  try {
    return asRecord(await response.json());
  } catch {
    return null;
  }
}

type CacheEntry = { expiresAt: number; decoded: DecodedVehicle };
const cache = new Map<string, CacheEntry>();

/** Test helper. Not used by application code. */
export function clearDecoderCache(): void {
  cache.clear();
}

function readCache(key: string): DecodedVehicle | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return { ...entry.decoded, cached: true };
}

function writeCache(key: string, decoded: DecodedVehicle): void {
  if (cache.size >= CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, decoded });
}

export function normalizeDecodedVehicle(input: string, data: JsonRecord): DecodedVehicle {
  const vehicle = asRecord(data.vehicle) ?? {};
  const vinStructure = asRecord(data.vin_structure) ?? {};
  const typeRaw = pickString(data, ['type'], 'unknown');
  const type: DecodedVehicleType =
    typeRaw === 'vin' || typeRaw === 'jdm_chassis' ? typeRaw : 'unknown';

  const make = pickString(vehicle, ['make'], pickString(vinStructure, ['wmi_make'], ''));
  const model = pickString(vehicle, ['model'], '');
  const year = pickString(vehicle, ['year'], '');
  const years = pickString(vehicle, ['years'], '');
  const engineLitres = pickString(vehicle, ['engine_litres'], '');
  // JDM responses already carry a complete engine string ("1NZ-FE 1,496cc").
  // VIN responses carry only litres, so make it readable without inventing cc.
  const engine = pickString(vehicle, ['engine'], engineLitres ? `${engineLitres} L` : '');
  const headline = pickString(vehicle, ['headline'], [year, make, model].filter(Boolean).join(' '));

  return {
    ok: true,
    input: pickString(data, ['input'], input),
    type,
    headline,
    make,
    model,
    year,
    years,
    chassisCode: pickString(data, ['chassis_code'], ''),
    serial: pickString(data, ['serial'], pickString(vinStructure, ['serial'], '')),
    series: pickString(vehicle, ['series'], ''),
    trim: pickString(vehicle, ['trim'], ''),
    generation: pickString(vehicle, ['generation'], ''),
    body: pickString(vehicle, ['body'], ''),
    doors: pickString(vehicle, ['doors'], ''),
    engine,
    engineLitres,
    cylinders: pickString(vehicle, ['cylinders'], ''),
    horsepower: pickString(vehicle, ['horsepower'], ''),
    power: pickString(vehicle, ['power'], ''),
    fuel: pickString(vehicle, ['fuel'], ''),
    transmission: pickString(vehicle, ['transmission'], ''),
    drive: pickString(vehicle, ['drive'], pickString(vehicle, ['drivetrain'], '')),
    manufacturer: pickString(vehicle, ['manufacturer'], ''),
    plantCity: pickString(vehicle, ['plant_city'], ''),
    plantCountry: pickString(vehicle, ['plant_country'], ''),
    wmi: pickString(vinStructure, ['wmi'], ''),
    wmiMake: pickString(vinStructure, ['wmi_make'], ''),
    wmiCountry: pickString(vinStructure, ['wmi_country'], ''),
    vds: pickString(vinStructure, ['vds'], ''),
    checkDigit: pickString(vinStructure, ['check_digit'], ''),
    yearCode: pickString(vinStructure, ['year_code'], ''),
    plantCode: pickString(vinStructure, ['plant_code'], ''),
    source: pickString(data, ['source'], 'JP Sheet decoder'),
    attribution: pickString(data, ['attribution'], 'Decoded by JP Sheet — https://jpsheet.com'),
    cached: pickBoolean(data, ['cached'], false),
    note: pickString(data, ['note'], ''),
  };
}

/**
 * Decode a Japanese chassis number or 17-character VIN.
 *
 * Never throws: network failures, malformed JSON and upstream errors are
 * mapped to a lookup result so callers can keep the auction flow alive.
 */
export async function decodeVehicle(rawInput: string): Promise<DecodeLookup> {
  const input = rawInput.trim().toUpperCase().replace(/\s+/g, '');
  if (!input) {
    return { kind: 'invalid', message: 'Enter a chassis number or VIN to decode.' };
  }

  const cached = readCache(input);
  if (cached) return { kind: 'found', decoded: cached };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${decoderEndpoint()}?vin=${encodeURIComponent(input)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const data = await readJson(response);

    if (response.status === 400) {
      return {
        kind: 'invalid',
        message: pickString(data, ['error'], 'That chassis number or VIN is not valid.'),
      };
    }
    if (response.status === 404) return { kind: 'not_found' };
    if (response.status === 429) {
      return {
        kind: 'rate_limited',
        message: pickString(
          data,
          ['error'],
          'The free decoder limit has been reached. Please retry in a few minutes.'
        ),
        retryAfterSeconds: retryAfterSeconds(response),
      };
    }
    if (!response.ok) {
      return {
        kind: 'unavailable',
        message: 'The vehicle decoder is temporarily unavailable. Please retry in a moment.',
      };
    }
    if (!data || data.ok !== true) {
      return {
        kind: 'unavailable',
        message: 'The vehicle decoder returned an unexpected response.',
      };
    }

    const decoded = normalizeDecodedVehicle(input, data);
    writeCache(input, decoded);
    return { kind: 'found', decoded };
  } catch (error) {
    console.error('[decoder] request failed', error);
    return {
      kind: 'unavailable',
      message: 'The vehicle decoder did not respond in time. Please retry in a moment.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
