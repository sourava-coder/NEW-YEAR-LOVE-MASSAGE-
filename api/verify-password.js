import {
  checkPasswordRateLimit,
  createSessionToken,
  getClientIp,
  readJsonBody,
  resetPasswordRateLimit,
  safeComparePassword,
  sendJson,
} from './_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  const configuredPassword = process.env.SURPRISE_PASSWORD;
  if (!configuredPassword || !configuredPassword.trim()) {
    return sendJson(res, 503, {
      ok: false,
      code: 'password_not_configured',
      error:
        'Server password is not configured yet. Please set SURPRISE_PASSWORD in your environment variables.',
    });
  }

  const ip = getClientIp(req);
  const limit = checkPasswordRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return sendJson(res, 429, {
      ok: false,
      code: 'rate_limited',
      error: `Too many tries. Please take a breath and try again in ${limit.retryAfterSec} seconds.`,
      retryAfterSec: limit.retryAfterSec,
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid request body.' });
  }

  const candidate = typeof body?.password === 'string' ? body.password.trim() : '';
  if (!candidate) {
    return sendJson(res, 400, { ok: false, error: 'Please enter the secret password.' });
  }

  // Gentle anti-brute-force delay
  await new Promise((resolve) => setTimeout(resolve, 250));

  const matched =
    safeComparePassword(candidate, configuredPassword.trim()) ||
    safeComparePassword(candidate.toLowerCase(), configuredPassword.trim().toLowerCase());

  if (!matched) {
    return sendJson(res, 401, {
      ok: false,
      code: 'invalid_password',
      error: 'That wasn’t quite it, my love. Think of our secret and try again.',
      remainingAttempts: limit.remaining,
    });
  }

  resetPasswordRateLimit(ip);
  const sessionToken = createSessionToken();
  if (!sessionToken) {
    return sendJson(res, 503, {
      ok: false,
      code: 'session_secret_missing',
      error: 'Server session signing is not configured yet.',
    });
  }
  return sendJson(res, 200, {
    ok: true,
    sessionToken,
  });
}
