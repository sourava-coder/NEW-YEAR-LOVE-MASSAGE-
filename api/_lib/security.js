import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

// Note: In-memory rate limits protect warm serverless instances.
// For distributed production rate-limiting, pair with Vercel Firewall / WAF rules.
const passwordAttempts = new Map();
const messageSubmissions = new Map();

const PASSWORD_WINDOW_MS = 15 * 60 * 1000;
const PASSWORD_MAX_ATTEMPTS = 6;
const MESSAGE_WINDOW_MS = 15 * 60 * 1000;
const MESSAGE_MAX_SUBMISSIONS = 6;
const TOKEN_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_RATE_LIMIT_ENTRIES = 1000;

export const RESPONSE_ID_PATTERN = /^[A-Za-z0-9_-]{20,64}$/;

export function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

function getSigningSecret() {
  if (process.env.SURPRISE_SESSION_SECRET && process.env.SURPRISE_SESSION_SECRET.length >= 16) {
    return process.env.SURPRISE_SESSION_SECRET;
  }
  // If only SURPRISE_PASSWORD is set in a simple deployment, derive a deterministic server-only signing key.
  if (process.env.SURPRISE_PASSWORD) {
    return crypto
      .createHash('sha256')
      .update(`golden-journey-session-v1:${process.env.SURPRISE_PASSWORD}`)
      .digest('hex');
  }
  return null;
}

export function hashIp(ip) {
  const salt = getSigningSecret() || crypto.randomBytes(16).toString('hex');
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 24);
}

function pruneExpiredEntries(store, now) {
  if (store.size < MAX_RATE_LIMIT_ENTRIES) return;
  for (const [k, v] of store.entries()) {
    if (now > v.resetAt) store.delete(k);
  }
}

function checkRateLimit(store, key, windowMs, maxCount) {
  const now = Date.now();
  pruneExpiredEntries(store, now);
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    const fresh = { count: 1, resetAt: now + windowMs };
    store.set(key, fresh);
    return { allowed: true, remaining: maxCount - 1, retryAfterSec: 0 };
  }
  if (entry.count >= maxCount) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { allowed: true, remaining: maxCount - entry.count, retryAfterSec: 0 };
}

export function checkPasswordRateLimit(ip) {
  return checkRateLimit(passwordAttempts, hashIp(ip), PASSWORD_WINDOW_MS, PASSWORD_MAX_ATTEMPTS);
}

export function resetPasswordRateLimit(ip) {
  passwordAttempts.delete(hashIp(ip));
}

export function checkMessageRateLimit(ip) {
  return checkRateLimit(messageSubmissions, hashIp(ip), MESSAGE_WINDOW_MS, MESSAGE_MAX_SUBMISSIONS);
}

export function safeComparePassword(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string') return false;
  const inputHash = crypto.createHash('sha256').update(input).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export function createSessionToken() {
  const secret = getSigningSecret();
  if (!secret) return null;
  const payload = {
    v: 1,
    scope: 'golden-journey-unlocked',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(12).toString('base64url'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  const secret = getSigningSecret();
  if (!secret || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.scope !== 'golden-journey-unlocked') return false;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function generateResponseId() {
  return crypto.randomBytes(18).toString('base64url');
}

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      raw += chunk;
      if (raw.length > 32 * 1024) {
        settled = true;
        req.destroy?.();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

export function sendJson(res, status, data) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(status).json(data);
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(data));
}

function stripControlChars(input) {
  // Remove unsafe ASCII control chars while preserving newline (\n) and tab (\t)
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

export function sanitizeMessageInput(body) {
  const rawMsg = typeof body?.message === 'string' ? stripControlChars(body.message) : '';
  const message = rawMsg.replace(/\r\n/g, '\n').trim();
  const senderRaw =
    typeof body?.senderName === 'string' ? stripControlChars(body.senderName).trim() : 'Priti';
  const recipientRaw =
    typeof body?.recipientName === 'string'
      ? stripControlChars(body.recipientName).trim()
      : 'Sourav';

  const senderName = (senderRaw || 'Priti').slice(0, 60);
  const recipientName = (recipientRaw || 'Sourav').slice(0, 60);

  if (!message) {
    return { ok: false, error: 'Please write a little message from your heart first.' };
  }
  if (message.length > 2000) {
    return { ok: false, error: 'Your message is a bit too long (maximum 2,000 characters).' };
  }
  return { ok: true, message, senderName, recipientName };
}
