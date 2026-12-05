/**
 * CARAPIS vehicle intelligence adapter (server-side only).
 *
 * IMPORTANT:
 * - CARAPIS is NOT a JP Sheet replacement and must not be treated as an
 *   original Japanese auction-sheet source.
 * - This adapter is config-gated. Without credentials it returns a structured
 *   disabled/not_configured result and never fabricates data.
 * - Endpoint paths are kept configurable because authenticated CARAPIS schema
 *   details could not be verified in this environment (docs page is SPA-only).
 *   Do not assume undocumented fields exist; responses are treated as unknown.
 */

export type CarapisStatus =
  | 'disabled'
  | 'not_configured'
  | 'unavailable'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'rate_limited'
  | 'error'
  | 'ok';

export type CarapisResult<T> =
  | { ok: true; status: 'ok'; data: T; source: 'carapis' }
  | { ok: false; status: Exclude<CarapisStatus, 'ok'>; message: string; source: 'carapis' };

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function trimSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function enabledFlag(): boolean {
  const raw = (process.env.CARAPIS_ENABLED || '').trim().toLowerCase();
  if (!raw) return true; // enabled by default when key exists
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on';
}

export function carapisConfigured(): boolean {
  return Boolean(
    (process.env.CARAPIS_API_KEY || '').trim() && (process.env.CARAPIS_API_BASE_URL || '').trim()
  );
}

export function carapisConfigStatus(): CarapisResult<null> {
  if (!enabledFlag()) {
    return {
      ok: false,
      status: 'disabled',
      message: 'CARAPIS is disabled by configuration.',
      source: 'carapis',
    };
  }
  if (!carapisConfigured()) {
    return {
      ok: false,
      status: 'not_configured',
      message: 'CARAPIS is not configured.',
      source: 'carapis',
    };
  }
  return { ok: true, status: 'ok', data: null, source: 'carapis' };
}

function baseUrl(): string {
  return trimSlash((process.env.CARAPIS_API_BASE_URL || '').trim());
}

function authHeaders(): Record<string, string> {
  const key = (process.env.CARAPIS_API_KEY || '').trim();
  // Header name is intentionally configurable because the authenticated docs
  // were not verifiable here. Default to Authorization Bearer; override via env.
  const headerName = (process.env.CARAPIS_AUTH_HEADER || 'Authorization').trim() || 'Authorization';
  const prefix = (process.env.CARAPIS_AUTH_PREFIX ?? 'Bearer').trim();
  const value = prefix ? `${prefix} ${key}` : key;
  return { [headerName]: value, Accept: 'application/json' };
}

async function carapisGet(path: string, timeoutMs = 12000): Promise<CarapisResult<JsonRecord>> {
  const cfg = carapisConfigStatus();
  if (!cfg.ok) return cfg;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${baseUrl()}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'GET',
      headers: authHeaders(),
      signal: controller.signal,
    });

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    const record = asRecord(data);

    if (response.status === 401)
      return {
        ok: false,
        status: 'unauthorized',
        message: 'CARAPIS authentication failed.',
        source: 'carapis',
      };
    if (response.status === 403)
      return {
        ok: false,
        status: 'forbidden',
        message: 'CARAPIS access denied or entitlement missing.',
        source: 'carapis',
      };
    if (response.status === 404)
      return {
        ok: false,
        status: 'not_found',
        message: 'CARAPIS resource not found.',
        source: 'carapis',
      };
    if (response.status === 429)
      return {
        ok: false,
        status: 'rate_limited',
        message: 'CARAPIS rate limit exceeded.',
        source: 'carapis',
      };
    if (!response.ok)
      return {
        ok: false,
        status: 'unavailable',
        message: `CARAPIS request failed (${response.status}).`,
        source: 'carapis',
      };

    return { ok: true, status: 'ok', data: record ?? { value: data }, source: 'carapis' };
  } catch (error) {
    console.error('[carapis] request failed', error);
    return {
      ok: false,
      status: 'unavailable',
      message: 'CARAPIS request failed.',
      source: 'carapis',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchCarapisSources(): Promise<CarapisResult<JsonRecord>> {
  // Path is configurable; default follows the prompt's mentioned discovery endpoint.
  const path = (process.env.CARAPIS_SOURCES_PATH || '/apix/api/sources/').trim();
  return carapisGet(path);
}

export async function fetchCarapisVehicleAnalytics(
  vehicleId: string
): Promise<CarapisResult<JsonRecord>> {
  const safeId = encodeURIComponent(vehicleId.trim());
  if (!safeId)
    return {
      ok: false,
      status: 'error',
      message: 'Missing CARAPIS vehicle id.',
      source: 'carapis',
    };
  // Path template configurable. Default matches the endpoint identifier provided.
  const template = (
    process.env.CARAPIS_AI_ANALYTICS_PATH_TEMPLATE || '/apix/ai/analytics/private/vehicles/{id}'
  ).trim();
  const path = template.replace('{id}', safeId);
  return carapisGet(path, 20000);
}

/**
 * Conservative intelligence lookup.
 * We only return analytics when a real CARAPIS vehicle ID is already known.
 * We do NOT guess IDs from chassis numbers.
 */
export async function getCarapisIntelligence(input: {
  carapisVehicleId?: string | null;
}): Promise<CarapisResult<JsonRecord>> {
  const cfg = carapisConfigStatus();
  if (!cfg.ok) return cfg;
  const id = (input.carapisVehicleId || '').trim();
  if (!id) {
    return {
      ok: false,
      status: 'not_found',
      message: 'No verified CARAPIS vehicle ID is associated with this chassis.',
      source: 'carapis',
    };
  }
  return fetchCarapisVehicleAnalytics(id);
}
