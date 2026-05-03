# OSINT Backend — Node.js (Express + TypeScript)

Reference implementation of the `/api/osint/analyze` endpoint.

## Quick start

```bash
cd backend-guide/nodejs
cp .env.example .env       # fill in API keys
npm install
npm run dev                # http://localhost:8080
```

Then in the **frontend** project root `.env`:

```
VITE_OSINT_API_URL=http://localhost:8080
```

Restart `bun dev` and you're connected.

## Project layout

```
src/
├── server.ts          ← Express bootstrap, CORS, auth, rate limiter
├── analyze.ts         ← POST /api/osint/analyze — dispatches by `type`
└── engines/
    ├── username.ts    ← parallel HTTP probes
    ├── email.ts       ← HIBP + DNS MX + disposable check
    ├── url.ts         ← Google Safe Browsing + WHOIS + SSL
    ├── phone.ts       ← Numverify
    └── image.ts       ← base64 → Vision API + EXIF
```

## Required environment variables

```
PORT=8080
ALLOWED_ORIGIN=http://localhost:8081      # your frontend dev URL

# Engine API keys (all server-side, never exposed)
HIBP_API_KEY=
GOOGLE_SAFE_BROWSING_KEY=
GOOGLE_VISION_KEY=
NUMVERIFY_KEY=
VIRUSTOTAL_KEY=
```

## Production checklist

- [ ] HTTPS terminated by your platform (Render, Fly, Vercel, etc.)
- [ ] `ALLOWED_ORIGIN` set to your real frontend domain
- [ ] Rate limiting enabled (already wired with `express-rate-limit`)
- [ ] Real auth — verify the `Bearer` token instead of accepting any value
- [ ] Image upload size limit (default 10 MB in `server.ts`)
- [ ] Logs ship to your observability stack
