// Edge function: OSINT analyze
// Dispatches user input to the right external API, normalizes the response
// into a unified OsintReport, and returns it. Keys stay server-side.

import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

type InputType = "username" | "email" | "image" | "url" | "phone" | "unknown";
type Level = "low" | "medium" | "high";

interface Finding {
  id: string;
  title: string;
  detail?: string;
  severity: number;
  source?: string;
  category:
    | "footprint" | "breach" | "impersonation" | "malicious"
    | "misuse" | "metadata" | "reputation";
}

interface Report {
  input: string;
  inputType: InputType;
  score: number;
  level: Level;
  explanation: string;
  findings: Finding[];
  evidence: { timestamp: string; label: string; payload: string; sha256: string; source?: string }[];
  sources: string[];
  generatedAt: string;
  engineVersion: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const sha256 = async (s: string): Promise<string> => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
};

const toLevel = (s: number): Level => (s >= 70 ? "high" : s >= 35 ? "medium" : "low");

const computeScore = (findings: Finding[]): number => {
  if (!findings.length) return 0;
  const max = Math.max(...findings.map(f => f.severity));
  const avg = findings.reduce((a, f) => a + f.severity, 0) / findings.length;
  return Math.min(100, Math.round(max * 0.6 + avg * 0.4));
};

const explain = (level: Level, type: InputType): string => {
  const t = { username: "this username", email: "this email address", url: "this website",
              phone: "this phone number", image: "this image", unknown: "this input" }[type];
  if (level === "high") return `We found strong signals that ${t} is risky. Treat with caution and follow the recommended steps below.`;
  if (level === "medium") return `${t.charAt(0).toUpperCase()+t.slice(1)} shows some concerning signals. Review the findings before trusting it.`;
  return `${t.charAt(0).toUpperCase()+t.slice(1)} looks clean based on the checks we ran. Stay vigilant.`;
};

async function makeEvidence(label: string, payload: unknown, source?: string) {
  const str = JSON.stringify(payload);
  return { timestamp: new Date().toISOString(), label, payload: str, sha256: await sha256(str), source };
}

// ---------- URL: Google Safe Browsing ----------
async function analyzeUrl(input: string): Promise<{ findings: Finding[]; sources: string[]; raw: unknown }> {
  const key = Deno.env.get("GOOGLE_SAFE_BROWSING_API_KEY");
  if (!key) throw new Error("GOOGLE_SAFE_BROWSING_API_KEY is not configured");

  const body = {
    client: { clientId: "traana-ai", clientVersion: "1.0" },
    threatInfo: {
      threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: [{ url: input }],
    },
  };
  const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${key}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Safe Browsing failed: ${res.status}`);
  const data = await res.json();
  const matches: any[] = data.matches ?? [];
  const findings: Finding[] = matches.length
    ? matches.map((m, i) => ({
        id: `gsb-${i}`,
        title: `Flagged: ${m.threatType}`,
        detail: `Google Safe Browsing matched this URL as ${m.threatType}.`,
        severity: 90,
        category: "malicious" as const,
        source: input,
      }))
    : [{ id: "gsb-clean", title: "No threats found by Google Safe Browsing", severity: 5, category: "reputation" as const }];
  return { findings, sources: [input], raw: data };
}

// ---------- Email: Abstract Email Validation ----------
async function analyzeEmail(input: string): Promise<{ findings: Finding[]; sources: string[]; raw: unknown }> {
  const key = Deno.env.get("ABSTRACT_EMAIL_API_KEY");
  if (!key) throw new Error("ABSTRACT_EMAIL_API_KEY is not configured");
  const q = `?api_key=${encodeURIComponent(key)}&email=${encodeURIComponent(input)}`;
  let res = await fetch(`https://emailvalidation.abstractapi.com/v1/${q}`);
  let data: any = null;
  if (res.ok) {
    data = await res.json();
  } else {
    await res.body?.cancel();
    // Newer Abstract keys only work with the Email Reputation API.
    const rep = await fetch(`https://emailreputation.abstractapi.com/v1/${q}`);
    if (rep.ok) {
      const r: any = await rep.json();
      data = {
        is_disposable_email: { value: Boolean(r.email_quality?.is_disposable) },
        is_free_email: { value: Boolean(r.email_quality?.is_free_email) },
        is_role_email: { value: Boolean(r.email_quality?.is_role) },
        is_mx_found: { value: r.email_deliverability?.is_mx_valid ?? true },
        is_smtp_valid: { value: r.email_deliverability?.is_smtp_valid ?? true },
        deliverability: String(r.email_deliverability?.status ?? "").toUpperCase(),
        quality_score: r.email_quality?.score,
      };
    } else {
      await rep.body?.cancel();
      console.error(`Abstract email failed: ${res.status} / ${rep.status}`);
      return {
        findings: [{
          id: "em-unavailable",
          title: "Email validation service unavailable",
          severity: 0,
          category: "metadata",
          detail: rep.status === 401 || res.status === 401
            ? "The email validation API key was rejected. An admin should update the Abstract API key."
            : "The email validation service could not be reached. Try again later.",
        }],
        sources: [],
        raw: null,
      };
    }
  }
  const findings: Finding[] = [];
  if (data.is_disposable_email?.value) findings.push({ id: "em-disp", title: "Disposable email address", severity: 70, category: "reputation", detail: "This email uses a temporary/disposable provider — often abused for fraud." });
  if (data.is_free_email?.value) findings.push({ id: "em-free", title: "Free email provider", severity: 15, category: "metadata" });
  if (data.deliverability && data.deliverability !== "DELIVERABLE")
    findings.push({ id: "em-deliv", title: `Deliverability: ${data.deliverability}`, severity: 45, category: "reputation" });
  if (data.is_mx_found?.value === false)
    findings.push({ id: "em-mx", title: "No MX records — domain cannot receive mail", severity: 60, category: "metadata" });
  if (typeof data.quality_score === "string") {
    const q = parseFloat(data.quality_score);
    if (!isNaN(q) && q < 0.5) findings.push({ id: "em-q", title: `Low quality score (${q})`, severity: 50, category: "reputation" });
  }
  if (!findings.length) findings.push({ id: "em-ok", title: "Email looks valid and reputable", severity: 5, category: "reputation" });
  return { findings, sources: [], raw: data };
}

// ---------- Phone & Username: IPQualityScore ----------
async function analyzePhone(input: string): Promise<{ findings: Finding[]; sources: string[]; raw: unknown }> {
  const key = Deno.env.get("IPQS_API_KEY");
  if (!key) throw new Error("IPQS_API_KEY is not configured");
  const res = await fetch(`https://ipqualityscore.com/api/json/phone/${key}/${encodeURIComponent(input)}`);
  if (!res.ok) throw new Error(`IPQS phone failed: ${res.status}`);
  const data: any = await res.json();
  const findings: Finding[] = [];
  if (data.fraud_score >= 75) findings.push({ id: "p-fraud", title: `High fraud score (${data.fraud_score})`, severity: 85, category: "reputation" });
  else if (data.fraud_score >= 40) findings.push({ id: "p-fraud", title: `Moderate fraud score (${data.fraud_score})`, severity: 55, category: "reputation" });
  if (data.recent_abuse) findings.push({ id: "p-abuse", title: "Recently reported for abuse", severity: 80, category: "reputation" });
  if (data.VOIP) findings.push({ id: "p-voip", title: "VOIP number", severity: 40, category: "metadata", detail: "Often used to mask identity." });
  if (data.spammer) findings.push({ id: "p-spam", title: "Marked as spammer", severity: 75, category: "reputation" });
  if (data.carrier) findings.push({ id: "p-meta", title: `Carrier: ${data.carrier}${data.country ? " (" + data.country + ")" : ""}`, severity: 10, category: "metadata" });
  if (!findings.length) findings.push({ id: "p-ok", title: "No spam or fraud signals", severity: 5, category: "reputation" });
  return { findings, sources: [], raw: data };
}

async function analyzeUsername(input: string): Promise<{ findings: Finding[]; sources: string[]; raw: unknown }> {
  // IPQS doesn't probe usernames; do a lightweight HTTP existence probe across platforms.
  const platforms: Record<string, string> = {
    GitHub: `https://github.com/${input}`,
    Reddit: `https://www.reddit.com/user/${input}/about.json`,
    Instagram: `https://www.instagram.com/${input}/`,
    TikTok: `https://www.tiktok.com/@${input}`,
    Medium: `https://medium.com/@${input}`,
    "Dev.to": `https://dev.to/${input}`,
  };
  const findings: Finding[] = [];
  const sources: string[] = [];
  const raw: Record<string, number> = {};
  await Promise.all(Object.entries(platforms).map(async ([name, url], i) => {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(url, { method: "GET", redirect: "manual", signal: ctrl.signal,
        headers: { "User-Agent": "Mozilla/5.0 TraanaAI-OSINT" } });
      clearTimeout(t);
      raw[name] = r.status;
      if (r.status >= 200 && r.status < 400) {
        sources.push(url);
        findings.push({
          id: `un-${i}`, title: `Account found on ${name}`,
          detail: `Username "${input}" exists on ${name}.`,
          severity: 30, source: url, category: "footprint",
        });
      }
    } catch { /* ignore individual platform errors */ }
  }));
  if (!findings.length) findings.push({ id: "un-none", title: "No accounts found on common platforms", severity: 5, category: "footprint" });
  return { findings, sources, raw };
}

// ---------- Image: Sightengine ----------
async function analyzeImage(args: { url?: string; base64?: string; mime?: string }): Promise<{ findings: Finding[]; sources: string[]; raw: unknown }> {
  const user = Deno.env.get("SIGHTENGINE_API_USER");
  const secret = Deno.env.get("SIGHTENGINE_API_SECRET");
  if (!user || !secret) throw new Error("SIGHTENGINE_API_USER / SIGHTENGINE_API_SECRET not configured");

  const models = "nudity-2.1,wad,offensive,gore,deepfake";
  let res: Response;
  if (args.url) {
    const u = new URL("https://api.sightengine.com/1.0/check.json");
    u.searchParams.set("url", args.url);
    u.searchParams.set("models", models);
    u.searchParams.set("api_user", user);
    u.searchParams.set("api_secret", secret);
    res = await fetch(u.toString());
  } else {
    const fd = new FormData();
    const bin = Uint8Array.from(atob(args.base64!), c => c.charCodeAt(0));
    fd.append("media", new Blob([bin], { type: args.mime || "application/octet-stream" }), "upload");
    fd.append("models", models);
    fd.append("api_user", user);
    fd.append("api_secret", secret);
    res = await fetch("https://api.sightengine.com/1.0/check.json", { method: "POST", body: fd });
  }
  if (!res.ok) throw new Error(`Sightengine failed: ${res.status}`);
  const data: any = await res.json();
  const findings: Finding[] = [];
  const nudity = data.nudity?.sexual_activity ?? data.nudity?.raw ?? 0;
  if (nudity > 0.5) findings.push({ id: "i-nsfw", title: "Explicit / NSFW content detected", severity: 90, category: "misuse" });
  if ((data.weapon ?? 0) > 0.5) findings.push({ id: "i-weap", title: "Weapon detected", severity: 70, category: "misuse" });
  if ((data.drugs ?? 0) > 0.5) findings.push({ id: "i-drug", title: "Drugs detected", severity: 65, category: "misuse" });
  if ((data.gore?.prob ?? data.gore ?? 0) > 0.5) findings.push({ id: "i-gore", title: "Graphic / gore content", severity: 80, category: "misuse" });
  if ((data.offensive?.prob ?? 0) > 0.5) findings.push({ id: "i-off", title: "Offensive symbols detected", severity: 60, category: "misuse" });
  if ((data.type?.deepfake ?? 0) > 0.5) findings.push({ id: "i-df", title: "Possible deepfake", severity: 85, category: "malicious" });
  if (!findings.length) findings.push({ id: "i-ok", title: "No harmful content detected", severity: 10, category: "reputation" });
  return { findings, sources: args.url ? [args.url] : [], raw: data };
}

// ---------- Handler ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json() as {
      input?: string; type?: InputType;
      imageBase64?: string; imageMime?: string; imageName?: string;
    };
    const type: InputType = body.type ?? "unknown";
    const inputStr = body.input ?? body.imageName ?? "image";

    let result: { findings: Finding[]; sources: string[]; raw: unknown };
    let label = "raw upstream response";

    switch (type) {
      case "url": result = await analyzeUrl(body.input!); label = "Google Safe Browsing"; break;
      case "email": result = await analyzeEmail(body.input!); label = "Abstract Email Validation"; break;
      case "phone": result = await analyzePhone(body.input!); label = "IPQualityScore phone"; break;
      case "username": result = await analyzeUsername(body.input!); label = "Platform probe"; break;
      case "image":
        result = await analyzeImage({ url: body.input, base64: body.imageBase64, mime: body.imageMime });
        label = "Sightengine"; break;
      default: return json({ error: "Unsupported input type" }, 400);
    }

    const score = computeScore(result.findings);
    const level = toLevel(score);
    const report: Report = {
      input: inputStr, inputType: type, score, level,
      explanation: explain(level, type),
      findings: result.findings,
      evidence: [await makeEvidence(label, result.raw)],
      sources: Array.from(new Set(result.sources)),
      generatedAt: new Date().toISOString(),
      engineVersion: `${type}/edge-1.0.0`,
    };
    return json(report);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("osint-analyze error:", msg);
    return json({ error: msg }, 500);
  }
});
