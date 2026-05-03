# OSINT Backend Contract

The frontend calls **one endpoint** on your backend. This document is the source of truth for the request/response shape — keep your backend in sync with `_shared/types.ts`.

## Configuration

Set in the project's `.env`:

```
VITE_OSINT_API_URL=https://api.yourdomain.com
```

(no trailing slash)

## Endpoint

```
POST {VITE_OSINT_API_URL}/api/osint/analyze
```

### Headers

| Header          | Value                          | Notes                                                                     |
|-----------------|--------------------------------|---------------------------------------------------------------------------|
| `Content-Type`  | `application/json`             | Always JSON — including image uploads (base64).                           |
| `Authorization` | `Bearer <token>`               | Pulled from the logged-in user. May be absent for anonymous calls.        |

### Request body (`AnalyzeRequest`)

```ts
{
  input?: string;        // username | email | url | phone | image-url
  imageBase64?: string;  // base64 (NO data: prefix), required for image scans
  imageMime?: string;    // e.g. "image/jpeg" — required when imageBase64 set
  imageName?: string;    // optional original filename
  type?: "username" | "email" | "image" | "url" | "phone"; // forced; backend may auto-detect if omitted
}
```

Exactly one of `input` or `imageBase64` must be present.

### Response body (`OsintReport`) — **must match this shape exactly**

```ts
{
  input: string;                 // sanitized echo of the input
  inputType: "username"|"email"|"image"|"url"|"phone"|"unknown";
  score: number;                 // 0..100
  level: "low" | "medium" | "high";
  explanation: string;           // short human summary
  findings: Array<{
    id: string;
    title: string;
    detail?: string;
    severity: number;            // 0..100
    source?: string;
    category: "footprint"|"breach"|"impersonation"|"malicious"|"misuse"|"metadata"|"reputation";
  }>;
  evidence: Array<{
    timestamp: string;           // ISO 8601
    label: string;
    payload: string;             // serialized snapshot that was hashed
    sha256: string;              // hex SHA-256 of `payload`
    source?: string;
  }>;
  sources: string[];             // distinct upstream URLs
  generatedAt: string;           // ISO 8601
  engineVersion: string;         // e.g. "url/2.0.0"
}
```

## Error responses

- **4xx** — frontend shows the response body as the error and does **not** retry.
- **5xx / network / timeout** — frontend retries once with exponential backoff (400ms then 800ms), then surfaces the error.

Use plain text or a `{ "error": "..." }` JSON body — both are displayed.

## Engines your backend must implement

| `type`     | Real sources to call (recommendation)                                                |
|------------|--------------------------------------------------------------------------------------|
| `username` | HTTP-probe ~30 platform URL patterns in parallel; ignore individual failures         |
| `email`    | Have I Been Pwned + DNS MX lookup + disposable-domain list                           |
| `image`    | Google Vision SafeSearch + labels; EXIF parser; reverse-search proxy                 |
| `url`      | Google Safe Browsing + VirusTotal + WHOIS + SSL probe + redirect follower            |
| `phone`    | Numverify (carrier/region/line type) + spam reputation list                          |

## Security checklist

- [ ] All third-party API keys live on the backend (never in the frontend bundle).
- [ ] Input validation + sanitization on every field.
- [ ] Per-IP and per-user rate limiting.
- [ ] Image bytes processed in memory only — never written to long-term storage.
- [ ] `evidence[].sha256` computed server-side over the exact `payload` string returned.
- [ ] CORS allows the frontend origin and the `Authorization` header.
