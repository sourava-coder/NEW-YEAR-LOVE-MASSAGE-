# The Golden Journey ❤️

A secret, cinematic, multi-stage romantic New Year surprise created by **Sourav**, exclusively for **Priti**.

Built with **React**, **Vite**, **GSAP**, **Framer Motion**, **Canvas API**, **React Router**, **Web Audio API**, **Supabase**, and **Vercel Serverless Functions**.

---

## The Complete Nine-Stage Experience

1. **Golden Ticket** — Luxury black-and-gold foiled invitation card with animated particles, 3D tilt, ticket-opening tear animation, and golden sparkle sound.
2. **Draw the Heart** — Glowing pulsing heart outline with guiding comet. Supports Android touch and desktop mouse with real geometric coverage & precision recognition, plus reset & retry.
3. **Secret Password** — Glassmorphic wax-seal vault verified **strictly server-side** via `/api/verify-password` with timing-safe comparison, rate limiting, and signed HMAC session unlock tokens.
4. **New Year Message** — `"HAPPY NEW YEAR, PRITI ❤️"`, both names, synchronized typewriter text & sound, golden fireworks, floating hearts, and next arrow.
5. **Golden Scratch Card** — Realistic brushed metallic gold canvas foil with finger/mouse scratching, velocity-responsive scratch audio, and automatic reveal at ~55%.
6. **Our Memories** — Private Polaroid gallery loaded strictly from local project assets via `src/config/surpriseConfig.js` with captions, smooth animations, and a cinematic lightbox modal. (No upload form or admin panel.)
7. **Six Rocket Surprises** — Six independently clickable rockets, each with its own launch animation, pitch-shifted whoosh/boom audio, custom-colored firework burst, and unique romantic message. Completing all six unlocks the next stage with a finale volley.
8. **Her Personal Message** — `"Now it's your turn, Priti ❤️"` with validation, secure server-side saving to Supabase, unpredictable shareable URL generation, Copy Link, and WhatsApp Share.
9. **Sourav's Message Reveal (`/reply/:responseId`)** — Separate cinematic route featuring a sealed burgundy-and-gold envelope that opens to reveal Priti's exact saved message, name, and submission date, with graceful handling for invalid links.

---

## 1. Local Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` (never commit this file!) and set:

```env
SURPRISE_PASSWORD=your-secret-password
SURPRISE_SESSION_SECRET=a-long-random-hex-string
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

Generate a strong `SURPRISE_SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start the dev server (includes local API middleware mirroring Vercel serverless functions):

```bash
npm run dev
```

> **Note for local preview without Supabase:** During `npm run dev` only, if `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are not yet set, Stage 08 & Stage 09 automatically fall back to a local `.local-dev-replies.json` file so you can test the full envelope reveal flow end-to-end. In production on Vercel, Supabase is strictly required (no fake persistence is used).

---

## 2. Supabase Database Setup (Security & RLS)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates `public.love_replies` with strict constraints (`response_id` entropy pattern, message length 1–2000).
   - Enables **Row Level Security (RLS)** and revokes all direct privileges from `anon` and `authenticated`.
   - Only the server-side API using `SUPABASE_SERVICE_ROLE_KEY` can insert or fetch a single reply by its exact unpredictable `response_id`.
3. Copy your **Project URL** and **service_role secret key** into `.env` (local) and Vercel Environment Variables (production). **Never** expose the service-role key in frontend code or `VITE_*` variables.

---

## 3. Customize Content, Photos & Audio

All personal content lives in one file: **`src/config/surpriseConfig.js`**

- **Personal Photos (Stage 06):** Drop your images into `public/memories/` (e.g., `memory-01.jpg` … `memory-06.jpg`) and update the `image` paths in `surpriseConfig.memories.items`. Six romantic SVG placeholder illustrations are included until you add your photos.
- **Audio (Optional):** A built-in Web Audio API synthesizer already powers all typing ticks, sparkles, scratches, rocket whooshes, firework bursts, and an optional soft background music loop. To use custom MP3 files instead, drop them in `public/audio/` (`bg-music.mp3`, `typing.mp3`, `sparkle.mp3`, `scratch.mp3`, `rocket.mp3`, `firework.mp3`) and set `useCustomFiles: true` in `src/config/surpriseConfig.js`.

---

## 4. Tests & Production Build

```bash
npm run test:logic
npm run build
```

---

## 5. Deploy to Vercel

1. Push this project to a private GitHub repository (ensure `.env` is ignored).
2. Import the repository in [vercel.com](https://vercel.com).
3. Add these **Environment Variables** in Vercel Project Settings:
   - `SURPRISE_PASSWORD`
   - `SURPRISE_SESSION_SECRET`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy! `vercel.json` routes `/api/*` to the serverless functions and rewrites `/reply/:responseId` cleanly to the SPA.
