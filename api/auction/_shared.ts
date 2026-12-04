import type { VercelRequest } from '@vercel/node';

/** Vercel may deliver a JSON body as an object, a string, or a Buffer. */
export function readJsonBody(request: VercelRequest): Record<string, unknown> {
  const body = request.body as unknown;
  if (!body) return {};
  if (Buffer.isBuffer(body)) {
    try {
      const parsed = JSON.parse(body.toString('utf8'));
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (typeof body === 'object') return body as Record<string, unknown>;
  return {};
}

function clientKey(request: VercelRequest): string {
  const forwarded = request.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const ip = String(first || request.headers['x-real-ip'] || 'unknown')
    .split(',')[0]
    .trim();
  return ip || 'unknown';
}

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/**
 * Best-effort fixed-window rate limit.
 *
 * Serverless instances have independent memory, so this is a courtesy limit
 * rather than a hard guarantee. It stops a single client from hammering a warm
 * instance and keeps the live provider bill predictable.
 */
export function enforceRateLimit(
  request: VercelRequest,
  scope: string,
  limit: number,
  windowMs: number
): { ok: true } | { ok: false; retryAfterSeconds: number } {
  const now = Date.now();
  const key = `${scope}:${clientKey(request)}`;
  const bucket = buckets.get(key);

  // Keep the process-local map from growing without bound on a warm instance.
  if (buckets.size > 5000) {
    for (const [existingKey, existing] of buckets) {
      if (existing.resetAt <= now) buckets.delete(existingKey);
    }
    if (buckets.size > 8000) buckets.clear();
  }

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (bucket.count >= limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }

  bucket.count += 1;
  return { ok: true };
}
