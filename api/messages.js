import {
  checkMessageRateLimit,
  generateResponseId,
  getClientIp,
  getSupabaseAdmin,
  hashIp,
  readJsonBody,
  sanitizeMessageInput,
  sendJson,
  verifySessionToken,
} from './_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  const authHeader = req.headers?.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifySessionToken(bearerToken)) {
    return sendJson(res, 401, {
      ok: false,
      code: 'unauthorized',
      error: 'Please complete the secret password step before sending your message.',
    });
  }

  const ip = getClientIp(req);
  const limit = checkMessageRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return sendJson(res, 429, {
      ok: false,
      code: 'rate_limited',
      error: `A few too many messages were sent recently. Please try again in ${limit.retryAfterSec} seconds.`,
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid request body.' });
  }

  const validation = sanitizeMessageInput(body);
  if (!validation.ok) {
    return sendJson(res, 400, { ok: false, error: validation.error });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return sendJson(res, 503, {
      ok: false,
      code: 'supabase_not_configured',
      error:
        'Supabase is not configured on the server yet. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment variables.',
    });
  }

  const responseId = generateResponseId();
  const ipHash = hashIp(ip);

  // Server-side database rate limit check (works across cold/warm serverless instances)
  const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { count: recentCount, error: countError } = await supabase
    .from('love_replies')
    .select('id', { count: 'exact', head: true })
    .eq('client_ip_hash', ipHash)
    .gte('created_at', fifteenMinsAgo);

  if (countError) {
    console.error('[messages] Rate-limit query warning:', countError.message);
  } else if (typeof recentCount === 'number' && recentCount >= 8) {
    return sendJson(res, 429, {
      ok: false,
      code: 'rate_limited',
      error: 'Too many messages sent recently. Please wait a few minutes and try again.',
    });
  }

  const { data, error } = await supabase
    .from('love_replies')
    .insert({
      response_id: responseId,
      sender_name: validation.senderName,
      recipient_name: validation.recipientName,
      message: validation.message,
      client_ip_hash: ipHash,
    })
    .select('response_id, sender_name, recipient_name, created_at')
    .single();

  if (error) {
    console.error('[messages] Supabase insert error:', error.message);
    return sendJson(res, 500, {
      ok: false,
      error: 'We could not save your message right now. Please try again in a moment.',
    });
  }

  return sendJson(res, 201, {
    ok: true,
    responseId: data.response_id,
    senderName: data.sender_name,
    recipientName: data.recipient_name,
    createdAt: data.created_at,
    storageMode: 'supabase',
  });
}
