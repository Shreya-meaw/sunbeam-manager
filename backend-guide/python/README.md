# OSINT Backend — Python (FastAPI)

Reference implementation of the `/api/osint/analyze` endpoint.

## Quick start

```bash
cd backend-guide/python
python -m venv .venv
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # fill in API keys
uvicorn app.main:app --reload --port 8080
```

Then in the **frontend** project root `.env`:

```
VITE_OSINT_API_URL=http://localhost:8080
```

Restart `bun dev` and you're connected.

## Project layout

```
app/
├── main.py            ← FastAPI app, CORS, auth, rate limiter
├── analyze.py         ← POST /api/osint/analyze — dispatches by `type`
└── engines/
    ├── username.py    ← parallel HTTP probes via httpx.AsyncClient
    ├── email.py       ← HIBP + dnspython MX + disposable check
    ├── url.py         ← Google Safe Browsing + python-whois + ssl
    ├── phone.py       ← phonenumbers + Numverify
    └── image.py       ← base64 → Pillow + exifread + Vision API
```

## Required environment variables

```
PORT=8080
ALLOWED_ORIGIN=http://localhost:8081

HIBP_API_KEY=
GOOGLE_SAFE_BROWSING_KEY=
GOOGLE_VISION_KEY=
NUMVERIFY_KEY=
VIRUSTOTAL_KEY=
```

## Why pick Python here?

- Mature OSINT libs: `holehe`, `sherlock-project`, `phonenumbers`, `exifread`,
  `python-whois`.
- Easier to embed ML/image classification down the line.
- Same async story as Node thanks to `httpx.AsyncClient` + `asyncio.gather`.

## Production checklist

- [ ] Run behind `gunicorn -k uvicorn.workers.UvicornWorker` (multi-worker)
- [ ] HTTPS terminated by your platform
- [ ] `ALLOWED_ORIGIN` set to your real frontend domain
- [ ] Replace the placeholder bearer check with real JWT verification
- [ ] Limit JSON body size (FastAPI default is generous — clamp via reverse proxy)
- [ ] Rate limit (already wired with `slowapi`)
