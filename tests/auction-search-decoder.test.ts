import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import searchHandler from '../api/auction/search';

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

async function search(chassis: string, ip: string): Promise<MockResponse> {
  const response = makeMockResponse();
  const request = {
    method: 'POST',
    query: {},
    body: { chassisNumber: chassis },
    headers: { 'x-forwarded-for': ip },
  };
  await searchHandler(request as never, response as never);
  return response;
}

function decoderFound() {
  return makeResponse(200, {
    ok: true,
    type: 'jdm_chassis',
    chassis_code: 'NZE141',
    vehicle: { make: 'Toyota', model: 'Corolla Axio' },
  });
}

function routeFetch({
  searchBody,
  decoderBody = decoderFound(),
}: {
  searchBody: unknown;
  decoderBody?: Response;
}): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async (url: string | URL | Request) => {
    const target = String(url);
    if (target.includes('/api/v1/decode')) return decoderBody;
    if (target.includes('/business')) return makeResponse(200, searchBody);
    throw new Error(`unexpected url ${target}`);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const savedEnv = { ...process.env };

beforeEach(() => {
  process.env.NODE_ENV = 'test';
  delete process.env.VERCEL_ENV;
  delete process.env.AUCTION_DEPLOY_ENV;
  delete process.env.ALLOW_AUCTION_SANDBOX;
  process.env.JP_SHEET_API_KEY = 'live_key';
  delete process.env.JP_SHEET_API_URL;
  delete process.env.DATABASE_URL;
  delete process.env.NEON_DATABASE_URL;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_ANON_KEY;
  delete process.env.VITE_SUPABASE_URL;
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const key of Object.keys(process.env)) {
    if (!(key in savedEnv)) delete process.env[key];
  }
  Object.assign(process.env, savedEnv);
});

describe('POST /api/auction/search decoder integration', () => {
  it('returns decoded identity when the decoder knows the chassis but the auction source does not', async () => {
    routeFetch({ searchBody: { ok: true, found: false } });

    const response = await search('NZE141-6048723', '198.51.100.31');

    expect(response.statusCode).toBe(200);
    const body = response.body as {
      ok: boolean;
      found: boolean;
      auctionStatus: string;
      decoded: { model: string };
    };
    expect(body.ok).toBe(true);
    expect(body.found).toBe(false);
    expect(body.auctionStatus).toBe('not_found');
    expect(body.decoded.model).toBe('Corolla Axio');
  });

  it('still returns a plain 404 when neither source knows the chassis', async () => {
    routeFetch({
      searchBody: { ok: true, found: false },
      decoderBody: makeResponse(404, { ok: false, error: 'Not found' }),
    });

    const response = await search('ZZZZZ-0000000', '198.51.100.32');

    expect(response.statusCode).toBe(404);
    expect((response.body as { code: string }).code).toBe('not_found');
  });

  it('includes the decoded identity alongside a found auction record', async () => {
    routeFetch({
      searchBody: {
        ok: true,
        found: true,
        matches: [{ ref: 'match-1', make: 'Toyota', model: 'Corolla Axio', year: '2008' }],
      },
    });

    const response = await search('NZE141-6048724', '198.51.100.33');

    expect(response.statusCode).toBe(200);
    const body = response.body as {
      ok: boolean;
      found: boolean;
      decoded?: { model: string };
      preview: { model: string };
    };
    expect(body.ok).toBe(true);
    expect(body.found).toBe(true);
    expect(body.decoded?.model).toBe('Corolla Axio');
    expect(body.preview.model).toBe('Corolla Axio');
  });
});
