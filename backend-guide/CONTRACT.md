# OSINT API Contract (source of truth)

This is the wire format the frontend expects. Both the Node and Python reference
backends implement this — keep yours in sync.

## Endpoint

```
POST {VITE_OSINT_API_URL}/api/osint/analyze
```

### Request headers

| Header          | Value                | Notes                                          |
|-----------------|----------------------|------------------------------------------------|
| `Content-Type`  | `application/json`   | Always JSON, including image uploads (base64). |
| `Authorization` | `Bearer <token>`     | From the logged-in user. May be absent.        |

### Request body

```ts
{
  input?: string;        // username | email | url | phone | image-url
  imageBase64?: string;  // base64 (NO data: prefix), required for image scans
  imageMime?: string;    // e.g. "image/jpeg"
  imageName?: string;    // optional original filename
  type?: "username" | "email" | "image" | "url" | "phone";
}
```

Exactly one of `input` or `imageBase64` must be present.

### Response body — `OsintReport`

```ts
{
  input: string;
  inputType: "username"|"email"|"image"|"url"|"phone"|"unknown";
  score: number;            // 0..100
  level: "low" | "medium" | "high";
  explanation: string;
  findings: Array<{
    id: string;
    title: string;
    detail?: string;
    severity: number;       // 0..100
    source?: string;
    category: "footprint"|"breach"|"impersonation"|"malicious"|"misuse"|"metadata"|"reputation";
  }>;
  evidence: Array<{
    timestamp: string;      // ISO 8601
    label: string;
    payload: string;
    sha256: string;         // hex SHA-256 of `payload`
    source?: string;
  }>;
  sources: string[];
  generatedAt: string;      // ISO 8601
  engineVersion: string;    // e.g. "url/2.0.0"
}
```

### Errors

- **4xx** — frontend shows the body as-is and does NOT retry.
- **5xx / network / timeout** — frontend retries once with exponential backoff.

Return either plain text or `{ "error": "..." }`. Both render correctly.

### Score → level mapping (recommendation)

| Score   | Level    |
|---------|----------|
| 0–39    | `low`    |
| 40–69   | `medium` |
| 70–100  | `high`   |

### Recommended upstream sources per engine

| `type`     | Suggested sources                                                            |
|------------|------------------------------------------------------------------------------|
| `username` | HTTP-probe ~30 platform URL patterns in parallel; ignore individual failures |
| `email`    | Have I Been Pwned + DNS MX lookup + disposable-domain blocklist              |
| `image`    | Google Vision SafeSearch + EXIF parser + reverse-image-search proxy          |
| `url`      | Google Safe Browsing + VirusTotal + WHOIS + SSL probe + redirect follower    |
| `phone`    | Numverify (carrier/region/line type) + spam reputation list                  |
