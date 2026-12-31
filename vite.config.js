import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEV_STORE_PATH = path.resolve(__dirname, '.local-dev-replies.json');

function readDevReplies() {
  try {
    if (!fs.existsSync(DEV_STORE_PATH)) return {};
    return JSON.parse(fs.readFileSync(DEV_STORE_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function writeDevReplies(store) {
  fs.writeFileSync(DEV_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function readDotEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && !key.startsWith('VITE_')) {
      result[key] = val;
    }
  }
  return result;
}

function syncServerEnvFromFiles() {
  // Re-read .env and .env.local so edits to SURPRISE_PASSWORD etc. apply immediately in dev
  const baseEnv = readDotEnvFile(path.resolve(__dirname, '.env'));
  const localEnv = readDotEnvFile(path.resolve(__dirname, '.env.local'));
  const merged = { ...baseEnv, ...localEnv };
  for (const [key, val] of Object.entries(merged)) {
    process.env[key] = val;
  }
}

function goldenJourneyDevApiPlugin(env) {
  return {
    name: 'golden-journey-dev-api',
    configureServer(server) {
      // Load non-VITE server-only env vars into process.env for local API handlers
      for (const [key, val] of Object.entries(env)) {
        if (!key.startsWith('VITE_') && !(key in process.env)) {
          process.env[key] = val;
        }
      }
      syncServerEnvFromFiles();

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '';
        if (!rawUrl.startsWith('/api/')) return next();

        // Always pick up latest .env changes on dev API calls
        syncServerEnvFromFiles();

        const urlObj = new URL(rawUrl, 'http://localhost');
        const pathname = urlObj.pathname;

        const sec = await import('./api/_lib/security.js');
        const hasSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

        if (pathname === '/api/verify-password') {
          const { default: handler } = await import('./api/verify-password.js');
          return handler(req, res);
        }

        if (pathname === '/api/messages' && req.method === 'POST') {
          if (hasSupabase) {
            const { default: handler } = await import('./api/messages.js');
            return handler(req, res);
          }

          // Strict DEV-ONLY fallback so Stage 08 -> 09 can be tested locally before Supabase setup
          const authHeader = req.headers?.authorization || '';
          const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
          if (!sec.verifySessionToken(bearerToken)) {
            return sec.sendJson(res, 401, {
              ok: false,
              code: 'unauthorized',
              error: 'Please complete the secret password step before sending your message.',
            });
          }

          let body;
          try {
            body = await sec.readJsonBody(req);
          } catch {
            return sec.sendJson(res, 400, { ok: false, error: 'Invalid request body.' });
          }

          const validation = sec.sanitizeMessageInput(body);
          if (!validation.ok) {
            return sec.sendJson(res, 400, { ok: false, error: validation.error });
          }

          const responseId = sec.generateResponseId();
          const createdAt = new Date().toISOString();
          const store = readDevReplies();
          store[responseId] = {
            responseId,
            senderName: validation.senderName,
            recipientName: validation.recipientName,
            message: validation.message,
            createdAt,
          };
          writeDevReplies(store);

          return sec.sendJson(res, 201, {
            ok: true,
            responseId,
            senderName: validation.senderName,
            recipientName: validation.recipientName,
            createdAt,
            storageMode: 'local-dev',
          });
        }

        const msgMatch = pathname.match(/^\/api\/messages\/([^/]+)$/);
        if (msgMatch && req.method === 'GET') {
          const responseId = decodeURIComponent(msgMatch[1]);
          req.query = { ...(req.query || {}), responseId };

          if (hasSupabase) {
            const { default: handler } = await import('./api/messages/[responseId].js');
            return handler(req, res);
          }

          if (!sec.RESPONSE_ID_PATTERN.test(responseId)) {
            return sec.sendJson(res, 404, {
              ok: false,
              code: 'not_found',
              error: 'This secret message link is invalid or could not be found.',
            });
          }

          const store = readDevReplies();
          const record = store[responseId];
          if (!record) {
            return sec.sendJson(res, 404, {
              ok: false,
              code: 'not_found',
              error: 'This secret message link does not exist or may have expired.',
            });
          }

          return sec.sendJson(res, 200, {
            ok: true,
            ...record,
            storageMode: 'local-dev',
          });
        }

        return next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), goldenJourneyDevApiPlugin(env)],
    server: {
      host: true,
      port: 5173,
      open: false,
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'motion-vendor': ['framer-motion'],
            'gsap-vendor': ['gsap'],
          },
        },
      },
    },
  };
});
