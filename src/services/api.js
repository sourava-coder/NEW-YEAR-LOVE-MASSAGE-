const SESSION_TOKEN_KEY = 'golden_journey_session_token';

export function getStoredSessionToken() {
  try {
    return sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredSessionToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota errors on restricted browsers
  }
}

export async function verifySecretPassword(password) {
  const res = await fetch('/api/verify-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const err = new Error(data.error || 'Could not verify the password.');
    err.status = res.status;
    err.code = data.code || 'verify_failed';
    throw err;
  }

  if (data.sessionToken) {
    setStoredSessionToken(data.sessionToken);
  }
  return data;
}

export async function savePersonalMessage({ message, senderName, recipientName }) {
  const token = getStoredSessionToken();
  const res = await fetch('/api/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ message, senderName, recipientName }),
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const err = new Error(data.error || 'Could not save your message.');
    err.status = res.status;
    err.code = data.code || 'save_failed';
    throw err;
  }

  return data;
}

export async function fetchReplyMessage(responseId) {
  const res = await fetch(`/api/messages/${encodeURIComponent(responseId)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const err = new Error(data.error || 'Could not open this message.');
    err.status = res.status;
    err.code = data.code || 'fetch_failed';
    throw err;
  }

  return data;
}

export function buildReplyShareUrl(responseId) {
  const configured = import.meta.env.VITE_PUBLIC_APP_URL;
  const origin =
    typeof configured === 'string' && configured.trim()
      ? configured.trim().replace(/\/+$/, '')
      : typeof window !== 'undefined'
        ? window.location.origin
        : '';
  return `${origin}/reply/${encodeURIComponent(responseId)}`;
}
