import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDecoderCache, decodeVehicle, normalizeDecodedVehicle } from '../api/_decoder';
import decodeHandler from '../api/auction/decode';

function makeResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {}
): Response {
  const lower = new Map(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]));
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
    headers: { get: (key: string) => lower.get(key.toLowerCase()) ?? null },
  } as unknown as Response;
}

beforeEach(() => {
  clearDecoderCache();
  delete process.env.JP_SHEET_DECODER_URL;
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.JP_SHEET_DECODER_URL;
});

describe('normalizeDecodedVehicle', () => {
  it('maps a 17-character VIN response with its VIN structure', () => {
    const decoded = normalizeDecodedVehicle('JTDKARFU2J3060748', {
      ok: true,
      type: 'vin',
      input: 'JTDKARFU2J3060748',
      vehicle: {
        headline: '2018 Toyota Prius',
        make: 'Toyota',
        model: 'Prius',
        year: '2018',
        series: 'XW50',
        trim: 'Two',
        body: 'Hatchback',
        doors: '5',
        engine_litres: '1.8',
        cylinders: '4',
        horsepower: '121',
        fuel: 'Petrol/Electric',
        transmission: 'CVT',
        drive: 'FWD',
        manufacturer: 'Toyota Motor Corp.',
        plant_city: 'Toyota City',
        plant_country: 'Japan',
      },
      vin_structure: {
        wmi: 'JTD',
        vds: 'KARFU2J3',
        check_digit: '0',
        year_code: 'J',
        plant_code: '6',
        serial: '060748',
        wmi_make: 'Toyota',
        wmi_country: 'Japan',
      },
      source: 'JP Sheet',
      cached: false,
      attribution: 'Decoded by JP Sheet — https://jpsheet.com',
    });

    expect(decoded.type).toBe('vin');
    expect(decoded.make).toBe('Toyota');
    expect(decoded.model).toBe('Prius');
    expect(decoded.year).toBe('2018');
    expect(decoded.headline).toBe('2018 Toyota Prius');
    expect(decoded.engine).toBe('1.8 L');
    expect(decoded.cylinders).toBe('4');
    expect(decoded.horsepower).toBe('121');
    expect(decoded.drive).toBe('FWD');
    expect(decoded.wmi).toBe('JTD');
    expect(decoded.wmiCountry).toBe('Japan');
    expect(decoded.serial).toBe('060748');
    expect(decoded.checkDigit).toBe('0');
    expect(decoded.attribution).toContain('jpsheet.com');
  });

  it('maps a Japanese chassis response including generation and power', () => {
    const decoded = normalizeDecodedVehicle('NZE141-6048723', {
      ok: true,
      type: 'jdm_chassis',
      chassis_code: 'NZE141',
      serial: '6048723',
      vehicle: {
        make: 'Toyota',
        model: 'Corolla Axio',
        generation: 'E140',
        years: '2006–2012',
        engine: '1NZ-FE 1,496cc',
        power: '110 PS',
        transmission: 'CVT',
        drivetrain: 'FF',
        body: 'Sedan',
        fuel: 'Petrol',
      },
      source: 'JP Sheet',
      cached: true,
    });

    expect(decoded.type).toBe('jdm_chassis');
    expect(decoded.chassisCode).toBe('NZE141');
    expect(decoded.serial).toBe('6048723');
    expect(decoded.generation).toBe('E140');
    expect(decoded.years).toBe('2006–2012');
    expect(decoded.engine).toBe('1NZ-FE 1,496cc');
    expect(decoded.power).toBe('110 PS');
    expect(decoded.drive).toBe('FF');
    expect(decoded.cached).toBe(true);
    // No composed headline was supplied, so it is built from known parts.
    expect(decoded.headline).toBe('Toyota Corolla Axio');
    expect(decoded.attribution).toContain('jpsheet.com');
  });

  it('falls back to the WMI make and never invents a model', () => {
    const decoded = normalizeDecodedVehicle('JTDKARFU2J3060748', {
      ok: true,
      type: 'vin',
      vehicle: {},
      vin_structure: { wmi_make: 'Toyota', wmi_country: 'Japan' },
    });

    expect(decoded.make).toBe('Toyota');
    expect(decoded.model).toBe('');
    expect(decoded.headline).toBe('Toyota');
  });
});

describe('decodeVehicle', () => {
  it('rejects empty input without calling the provider', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const result = await decodeVehicle('   ');

    expect(result.kind).toBe('invalid');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns a found lookup for a successful decode', async () => {
    const fetchMock = vi.fn(async () =>
      makeResponse(200, {
        ok: true,
        type: 'jdm_chassis',
        chassis_code: 'ZVW30',
        vehicle: { make: 'Toyota', model: 'Prius' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await decodeVehicle('zvw30-1234567');

    expect(result.kind).toBe('found');
    if (result.kind === 'found') {
      expect(result.decoded.model).toBe('Prius');
      expect(result.decoded.input).toBe('ZVW30-1234567');
    }
    const called = String(fetchMock.mock.calls[0]?.[0]);
    expect(called).toContain('vin=ZVW30-1234567');
  });

  it('maps a 404 to a not_found lookup', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => makeResponse(404, { ok: false, error: 'Not found' }))
    );

    const result = await decodeVehicle('ZZZZZ-0000000');

    expect(result.kind).toBe('not_found');
  });

  it('maps a 400 to an invalid lookup with the provider message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => makeResponse(400, { ok: false, error: 'VIN is too short' }))
    );

    const result = await decodeVehicle('ABC');

    expect(result.kind).toBe('invalid');
    if (result.kind === 'invalid') expect(result.message).toBe('VIN is too short');
  });

  it('maps a 429 to rate_limited and reads Retry-After', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        makeResponse(429, { ok: false, error: 'Slow down' }, { 'Retry-After': '120' })
      )
    );

    const result = await decodeVehicle('ZVW30-1234567');

    expect(result.kind).toBe('rate_limited');
    if (result.kind === 'rate_limited') {
      expect(result.retryAfterSeconds).toBe(120);
      expect(result.message).toBe('Slow down');
    }
  });

  it('never throws on a network failure', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('socket hang up');
      })
    );

    const result = await decodeVehicle('ZVW30-1234567');

    expect(result.kind).toBe('unavailable');
    consoleError.mockRestore();
  });

  it('caches repeat lookups and marks the cached result', async () => {
    const fetchMock = vi.fn(async () =>
      makeResponse(200, {
        ok: true,
        type: 'jdm_chassis',
        chassis_code: 'ZVW30',
        vehicle: { make: 'Toyota', model: 'Prius' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const first = await decodeVehicle('ZVW30-1234567');
    const second = await decodeVehicle('ZVW30-1234567');

    expect(first.kind).toBe('found');
    expect(second.kind).toBe('found');
    if (second.kind === 'found') expect(second.decoded.cached).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

type MockResponse = {
  statusCode: number;
  body: unknown;
  headers: Record<string, string>;
  setHeader: (key: string, value: string) => MockResponse;
  status: (code: number) => MockResponse;
  json: (payload: unknown) => MockResponse;
  end: () => MockResponse;
};

function makeMockResponse(): MockResponse {
  const response: MockResponse = {
    statusCode: 0,
    body: null,
    headers: {},
    setHeader(key, value) {
      response.headers[key] = value;
      return response;
    },
    status(code) {
      response.statusCode = code;
      return response;
    },
    json(payload) {
      response.body = payload;
      return response;
    },
    end() {
      return response;
    },
  };
  return response;
}

function makeRequest(
  options: {
    method?: string;
    vin?: string;
    ip?: string;
    origin?: string;
  } = {}
): Record<string, unknown> {
  return {
    method: options.method ?? 'GET',
    query: options.vin ? { vin: options.vin } : {},
    body: undefined,
    headers: {
      'x-forwarded-for': options.ip ?? '198.51.100.10',
      origin: options.origin,
    },
  };
}

async function callDecode(options: Parameters<typeof makeRequest>[0]): Promise<MockResponse> {
  const response = makeMockResponse();
  await decodeHandler(makeRequest(options) as never, response as never);
  return response;
}

describe('GET /api/auction/decode', () => {
  it('returns the normalized decoded vehicle for a valid input', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        makeResponse(200, {
          ok: true,
          type: 'jdm_chassis',
          chassis_code: 'ZVW30',
          vehicle: { make: 'Toyota', model: 'Prius' },
        })
      )
    );

    const response = await callDecode({
      vin: 'zvw30-1234567',
      ip: '198.51.100.21',
    });

    expect(response.statusCode).toBe(200);
    const body = response.body as { ok: boolean; decoded: { model: string; input: string } };
    expect(body.ok).toBe(true);
    expect(body.decoded.model).toBe('Prius');
    expect(body.decoded.input).toBe('ZVW30-1234567');
    expect(response.headers['Cache-Control']).toContain('max-age=3600');
  });

  it('rejects a malformed input with 400 before calling the provider', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await callDecode({ vin: 'AB', ip: '198.51.100.22' });

    expect(response.statusCode).toBe(400);
    expect((response.body as { code: string }).code).toBe('invalid');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 404 when the decoder has no record', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => makeResponse(404, { ok: false, error: 'Not found' }))
    );

    const response = await callDecode({
      vin: 'ZZZZZ-0000000',
      ip: '198.51.100.23',
    });

    expect(response.statusCode).toBe(404);
    expect((response.body as { code: string }).code).toBe('not_found');
  });

  it('rate limits repeated requests from the same client', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => makeResponse(404, { ok: false, error: 'Not found' }))
    );

    const ip = '203.0.113.77';
    let lastResponse: MockResponse | null = null;
    for (let index = 0; index < 61; index += 1) {
      lastResponse = await callDecode({ vin: `NZE141-00000${index}`, ip });
    }

    expect(lastResponse?.statusCode).toBe(429);
    expect((lastResponse?.body as { code: string }).code).toBe('rate_limited');
    expect(Number(lastResponse?.headers['Retry-After'])).toBeGreaterThan(0);
  });
});
