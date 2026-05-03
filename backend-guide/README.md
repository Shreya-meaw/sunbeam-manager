# OSINT Backend Integration Guide

The frontend is **backend-agnostic**. It POSTs to a single endpoint you own:

```
POST {VITE_OSINT_API_URL}/api/osint/analyze
```

You implement that endpoint in **any language/stack**. This folder shows two reference
implementations — pick the one that matches your stack and adapt freely.

```
backend-guide/
├── README.md              ← you are here
├── CONTRACT.md            ← request/response shape (source of truth)
├── nodejs/                ← Express + TypeScript reference
│   ├── README.md
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.ts
│       ├── analyze.ts
│       └── engines/
│           ├── username.ts
│           ├── email.ts
│           ├── url.ts
│           ├── phone.ts
│           └── image.ts
└── python/                ← FastAPI reference
    ├── README.md
    ├── requirements.txt
    ├── .env.example
    └── app/
        ├── main.py
        ├── analyze.py
        └── engines/
            ├── username.py
            ├── email.py
            ├── url.py
            ├── phone.py
            └── image.py
```

## How the frontend talks to your backend

1. User submits input in the UI.
2. Frontend dispatches to the correct engine (`src/features/osint/engines/*`).
3. Each engine calls `analyzeViaBackend(...)` in `src/features/osint/_shared/apiClient.ts`.
4. That sends a single `POST {VITE_OSINT_API_URL}/api/osint/analyze` with JSON body.
5. Your backend returns a fully formed `OsintReport` JSON.

**You only need ONE endpoint.** All five engines (username, email, url, phone, image)
hit the same URL — they're distinguished by the `type` field in the request body.

## Configure the frontend

In the project root `.env`:

```
VITE_OSINT_API_URL=https://api.yourdomain.com
```

(no trailing slash). Restart `bun dev` after changing it.

## Node.js vs Python — which to pick?

| Concern | Node.js (Express + TS) | Python (FastAPI) |
|--------|------------------------|-------------------|
| Best for | Teams already on JS/TS, shared types with frontend | Teams using ML/data libs, OSINT scripting |
| Concurrency | Async I/O native, great for parallel HTTP probes | `asyncio` + `httpx`, equally good |
| OSINT ecosystem | `axios`, `cheerio`, custom probes | `httpx`, `holehe`, `sherlock`, `phonenumbers`, `Pillow`, `exifread` |
| Image processing | `sharp` (fast, native) | `Pillow` + `exifread` (mature) |
| Type safety end-to-end | ✅ shared TS types possible | ❌ Pydantic on backend only |
| Hosting | Vercel, Render, Fly, AWS Lambda | Render, Fly, Railway, AWS Lambda (with Mangum) |
| Cold start | Faster | Slower (heavier deps) |

**Rule of thumb:** if you'll lean on Python OSINT libraries (`sherlock`, `holehe`,
`phonenumbers`, `exifread`), pick Python. Otherwise Node keeps the stack uniform.

## Both backends MUST

- Validate input on every field.
- Keep all third-party API keys server-side (never return them).
- Compute `evidence[].sha256` over the exact `payload` string they return.
- Allow CORS from your frontend origin and accept `Authorization: Bearer ...`.
- Rate-limit per IP and per user.
- Process image bytes in memory only — never persist to long-term storage.

See [`CONTRACT.md`](./CONTRACT.md) for the exact JSON shapes.
