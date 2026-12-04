import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCorsPreflight, corsOrigin, setCors } from '../../api/_cors.js';

/**
 * JP Sheet Business API search endpoint.
 * 
 * When JP Sheet Business credentials are configured, queries the live API.
 * When no credentials are found, returns sandbox mock data for development.
 * 
 * Expected POST body: { chassisNumber: string }
 * Returns: { found: boolean, vehicle?: any, no_record?: boolean, invalid?: boolean, provider_unavailable?: boolean, error?: string, provider?: string, report_ref?: string }
 */
export default async function handler(request: VercelRequest, response: VercelResponse) {
  const origin = corsOrigin(request.headers.origin as string | undefined);
  if (handleCorsPreflight(request, response, origin, 'POST, OPTIONS')) return;
  if (request.method !== 'POST') {
    setCors(response, origin);
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = request.body as Record<string, unknown>;
    const chassisNumber = String(body?.chassisNumber || '').trim();

    if (!chassisNumber) {
      setCors(response, origin);
      return response.status(400).json({ error: 'Chassis number is required' });
    }

    // JP Sheet Business API credentials
    const JP_SHEET_BUSINESS_ID = process.env.JP_SHEET_BUSINESS_ID;
    const JP_SHEET_BUSINESS_KEY = process.env.JP_SHEET_BUSINESS_KEY;
    const JP_SHEET_IS_LIVE = process.env.JP_SHEET_IS_LIVE === 'true';

    let apiUrl: string;
    let apiId: string;
    let apiKey: string;

    if (JP_SHEET_BUSINESS_ID && JP_SHEET_BUSINESS_KEY) {
      // Live mode
      apiUrl = 'https://api.jpsheet.com/v1/search';
      apiId = JP_SHEET_BUSINESS_ID;
      apiKey = JP_SHEET_BUSINESS_KEY;
    } else if (!JP_SHEET_BUSINESS_ID && !JP_SHEET_BUSINESS_KEY) {
      // Sandbox mode - no credentials needed for development
      apiUrl = 'https://sandbox.jpsheet.com/v1/search';
      apiId = 'sandbox-auto-spark';
      apiKey = 'sandbox-dev-key';
    } else {
      // Partial credentials - treat as unavailable
      setCors(response, origin);
      return response.status(503).json({
        provider_unavailable: true,
        error: 'Partial JP Sheet Business configuration. Please complete setup or use sandbox mode.',
      });
    }

    const payload = {
      chassis_number: chassisNumber,
      api_id: apiId,
      api_key: apiKey,
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    let fetchResponse: Response;
    try {
      fetchResponse = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (fetchError) {
      console.error('[auction/search] JP Sheet API fetch error:', fetchError);
      setCors(response, origin);
      return response.status(503).json({
        provider_unavailable: true,
        message: 'Unable to connect to JP Sheet Business service. Please try again shortly.',
      });
    } finally {
      clearTimeout(timeout);
    }

    let data: any;
    try {
      data = await fetchResponse.json();
    } catch (parseError) {
      console.error('[auction/search] JP Sheet API parse error:', parseError);
      setCors(response, origin);
      return response.status(502).json({
        provider_unavailable: true,
        message: 'Invalid response from JP Sheet Business service.',
      });
    }

    if (!fetchResponse.ok) {
      console.error('[auction/search] JP Sheet API error:', data);
      setCors(response, origin);
      return response.status(fetchResponse.status).json({
        provider_unavailable: true,
        message: data?.error || 'JP Sheet search failed',
      });
    }

    // Format response for frontend
    const result = {
      found: data?.found === true,
      vehicle: data?.vehicle || null,
      no_record: data?.no_record === true,
      invalid: data?.invalid === true,
      provider_unavailable: data?.provider_unavailable === true,
      error: data?.error || null,
      provider: data?.provider || 'jp_sheet_business',
      report_ref: data?.report_ref || null,
    };

    setCors(response, origin);
    return response.status(200).json(result);
  } catch (err) {
    console.error('[auction/search] server error:', err);
    setCors(response, origin);
    return response.status(500).json({ error: 'Server error during chassis search' });
  }
}