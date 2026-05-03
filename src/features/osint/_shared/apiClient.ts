/* =============================================================================
 * OSINT — LOCAL MOCK "API" CLIENT (frontend-only mode)
 * -----------------------------------------------------------------------------
 * The OSINT module is currently running in **frontend-only** mode: there is no
 * backend, no network call, and no API key needed. This file generates a
 * realistic OsintReport entirely in the browser so the UI works end-to-end.
 *
 * Public surface is intentionally identical to the previous backend client:
 *   • analyzeViaBackend(body, opts) → Promise<OsintReport>
 *   • fileToBase64(file) → Promise<string>
 *   • OsintApiError, AnalyzeRequest, AnalyzeOptions
 *
 * The engine files and the admin debug panel keep working without any changes.
 *
 * To wire a real backend later: replace the body of `analyzeViaBackend` with
 * a fetch() call (see backend-guide/CONTRACT.md for the wire format).
 * =========================================================================== */

import type { OsintFinding, OsintInputType, OsintReport } from "./types";
import { computeScore, explainScore, toLevel } from "./scoring";
import { makeEvidence } from "./evidence";
import {
  beginDebugEvent,
  finishDebugEvent,
  recordDebugAttempt,
} from "./debugStore";

/* ---------- Public types (kept stable for the rest of the module) -------- */

export interface AnalyzeRequest {
  input?: string;
  imageBase64?: string;
  imageMime?: string;
  imageName?: string;
  type?: OsintInputType;
}

export type AnalyzeResponse = OsintReport;

export class OsintApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "OsintApiError";
    this.status = status;
  }
}

export interface AnalyzeOptions {
  timeoutMs?: number;
  retries?: number;
  signal?: AbortSignal;
}

/* ---------- File → base64 helper (still useful for image previews) ------- */

export const fileToBase64 = async (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error ?? new Error("File read failed"));
    r.onload = () => {
      const result = String(r.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    r.readAsDataURL(file);
  });

/* ---------- Tiny seeded PRNG so results stay stable per input ------------ */

const seedFrom = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const mulberry32 = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* ---------- Per-engine mock finding generators --------------------------- */

const PLATFORMS = [
  "GitHub", "Twitter", "Instagram", "Reddit", "LinkedIn",
  "TikTok", "Pinterest", "Medium", "Dev.to", "StackOverflow",
];

const BREACHES = [
  "Adobe (2013)", "LinkedIn (2012)", "Dropbox (2012)", "Canva (2019)",
  "MyFitnessPal (2018)",
];

const buildMockReport = async (req: AnalyzeRequest): Promise<OsintReport> => {
  const inputStr =
    req.input ??
    req.imageName ??
    (req.imageBase64 ? `image:${req.imageBase64.slice(0, 16)}` : "unknown");
  const type: OsintInputType = req.type ?? "unknown";
  const rand = mulberry32(seedFrom(`${type}:${inputStr}`));

  const findings: OsintFinding[] = [];
  const sources: string[] = [];

  switch (type) {
    case "username": {
      const hitCount = 2 + Math.floor(rand() * 5); // 2–6 platforms
      for (let i = 0; i < hitCount; i++) {
        const plat = PLATFORMS[Math.floor(rand() * PLATFORMS.length)];
        const url = `https://${plat.toLowerCase()}.com/${inputStr}`;
        sources.push(url);
        findings.push({
          id: `un-${i}`,
          title: `Account on ${plat}`,
          detail: `Username "${inputStr}" appears to exist on ${plat}.`,
          severity: 25 + Math.floor(rand() * 20),
          source: url,
          category: "footprint",
        });
      }
      if (rand() > 0.7) {
        findings.push({
          id: "un-imp",
          title: "Possible impersonation variant",
          detail: `Similar handle "${inputStr}_" found on another platform.`,
          severity: 55,
          category: "impersonation",
        });
      }
      break;
    }
    case "email": {
      const breachCount = Math.floor(rand() * 3); // 0–2 breaches
      for (let i = 0; i < breachCount; i++) {
        const b = BREACHES[Math.floor(rand() * BREACHES.length)];
        findings.push({
          id: `em-${i}`,
          title: `Found in breach: ${b}`,
          detail: "Email address appears in a known data breach dataset.",
          severity: 60 + Math.floor(rand() * 25),
          category: "breach",
        });
      }
      const domain = inputStr.split("@")[1] ?? "";
      findings.push({
        id: "em-mx",
        title: domain ? `MX records resolved for ${domain}` : "Domain reachable",
        severity: 10,
        category: "metadata",
      });
      break;
    }
    case "url": {
      const malicious = rand() > 0.75;
      if (malicious) {
        findings.push({
          id: "u-mal",
          title: "Flagged by threat intelligence",
          detail: "URL matches a known phishing / malware signature.",
          severity: 90,
          category: "malicious",
        });
      } else {
        findings.push({
          id: "u-clean",
          title: "No threats detected",
          severity: 5,
          category: "reputation",
        });
      }
      sources.push(inputStr);
      break;
    }
    case "phone": {
      findings.push({
        id: "p-meta",
        title: "Carrier metadata available",
        detail: "Number is reachable and assigned to a mobile carrier.",
        severity: 15,
        category: "metadata",
      });
      if (rand() > 0.7) {
        findings.push({
          id: "p-spam",
          title: "Reported in spam databases",
          severity: 65,
          category: "reputation",
        });
      }
      break;
    }
    case "image": {
      findings.push({
        id: "i-exif",
        title: "EXIF metadata extracted",
        detail: "Image carries camera model and capture timestamp.",
        severity: 20,
        category: "metadata",
      });
      if (rand() > 0.6) {
        findings.push({
          id: "i-reuse",
          title: "Image re-used elsewhere online",
          severity: 50,
          category: "misuse",
        });
      }
      break;
    }
    default: {
      findings.push({
        id: "x-unknown",
        title: "Could not classify input",
        detail: "Input did not match any known pattern (username/email/url/phone/image).",
        severity: 10,
        category: "metadata",
      });
    }
  }

  const score = computeScore(findings);
  const evidence = [
    await makeEvidence(`${type} scan snapshot`, { input: inputStr, findings }),
  ];

  return {
    input: inputStr,
    inputType: type,
    score,
    level: toLevel(score),
    explanation: explainScore(score, findings),
    findings,
    evidence,
    sources: Array.from(new Set(sources)),
    generatedAt: new Date().toISOString(),
    engineVersion: `${type}/local-mock-1.0.0`,
  };
};

/* ---------- Public entrypoint -------------------------------------------- */

/** Sleep helper so the loading state actually shows. */
const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

/** Pull the auth token the same way AuthContext stores it. */
const getAuthToken = (): string | null => {
  try {
    const raw = localStorage.getItem("traana_user");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string; id?: string };
    return parsed.token ?? parsed.id ?? null;
  } catch {
    return null;
  }
};

/** Validate the shape returned by a real backend before trusting it. */
const isOsintReport = (v: unknown): v is OsintReport => {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.input === "string" &&
    typeof r.inputType === "string" &&
    typeof r.score === "number" &&
    Array.isArray(r.findings) &&
    Array.isArray(r.evidence)
  );
};

/** Real-backend path. Only invoked when mode === "backend". */
const fetchFromBackend = async (body: AnalyzeRequest): Promise<OsintReport> => {
  const base = (import.meta.env.VITE_OSINT_API_URL ?? "").replace(/\/$/, "");
  if (!base) {
    throw new OsintApiError(
      "Backend mode is selected but VITE_OSINT_API_URL is not set. Switch to Mock mode or configure the backend URL.",
    );
  }
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}/api/osint/analyze`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new OsintApiError(
      `Backend rejected request (${res.status}): ${text || res.statusText}`,
      res.status,
    );
  }
  const json = await res.json();
  if (!isOsintReport(json)) {
    throw new OsintApiError("Backend returned a malformed OsintReport.");
  }
  return json;
};

/**
 * Mode-aware analyze. Dispatches to the local mock generator OR the configured
 * backend based on the user's runtime selection (modeStore).
 */
export const analyzeViaBackend = async (
  body: AnalyzeRequest,
  _opts: AnalyzeOptions = {},
): Promise<AnalyzeResponse> => {
  // Lazy import to avoid a circular dep at module-eval time.
  const { getOsintMode } = await import("./modeStore");
  const mode = getOsintMode();
  const isMock = mode === "mock";

  const debugId = beginDebugEvent({
    url: isMock
      ? "local://mock/osint/analyze"
      : `${(import.meta.env.VITE_OSINT_API_URL ?? "").replace(/\/$/, "")}/api/osint/analyze`,
    method: "POST",
    requestHeaders: { "Content-Type": "application/json", "X-Osint-Mode": mode },
    requestBody: body,
  });

  const startedAt = new Date().toISOString();
  const start = Date.now();

  if (isMock) {
    // Simulate realistic latency so the loading UI is visible.
    await sleep(250 + Math.floor(Math.random() * 400));
  }

  try {
    const report = isMock ? await buildMockReport(body) : await fetchFromBackend(body);
    recordDebugAttempt(debugId, {
      attempt: 1,
      startedAt,
      durationMs: Date.now() - start,
      status: 200,
      outcome: "success",
    });
    finishDebugEvent(debugId, {
      finalOutcome: "success",
      finalStatus: 200,
      responseBody: report,
    });
    return report;
  } catch (err) {
    const status = err instanceof OsintApiError ? err.status : undefined;
    const message = err instanceof Error ? err.message : String(err);
    recordDebugAttempt(debugId, {
      attempt: 1,
      startedAt,
      durationMs: Date.now() - start,
      status,
      outcome: status && status >= 400 ? "http-error" : "network-error",
      errorMessage: message,
    });
    finishDebugEvent(debugId, {
      finalOutcome: "error",
      finalStatus: status,
      finalError: message,
    });
    if (err instanceof OsintApiError) throw err;
    throw new OsintApiError(message);
  }
};

