import { getSupabaseAdmin, RESPONSE_ID_PATTERN, sendJson } from '../_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  const responseId = String(req.query?.responseId || '').trim();
  if (!RESPONSE_ID_PATTERN.test(responseId)) {
    return sendJson(res, 404, {
      ok: false,
      code: 'not_found',
      error: 'This secret message link is invalid or could not be found.',
    });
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

  const { data, error } = await supabase
    .from('love_replies')
    .select('response_id, sender_name, recipient_name, message, created_at')
    .eq('response_id', responseId)
    .maybeSingle();

  if (error) {
    console.error('[messages/:responseId] Supabase read error:', error.message);
    return sendJson(res, 500, {
      ok: false,
      error: 'We could not open this letter right now. Please try again shortly.',
    });
  }

  if (!data) {
    return sendJson(res, 404, {
      ok: false,
      code: 'not_found',
      error: 'This secret message link does not exist or may have expired.',
    });
  }

  return sendJson(res, 200, {
    ok: true,
    responseId: data.response_id,
    senderName: data.sender_name,
    recipientName: data.recipient_name,
    message: data.message,
    createdAt: data.created_at,
    storageMode: 'supabase',
  });
}
