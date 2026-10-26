// Edge function: AI email risk assessment
// 1. Validates the signed-in investigator.
// 2. Collects OSINT signals for an email server-side (osint-analyze + public DNS).
// 3. Asks Lovable AI to summarize ONLY those signals into a risk assessment.

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createOpenAI } from "npm:@ai-sdk/openai@4.0.102";
import { Output, streamText } from "npm:ai@7.0.153";
import { z } from "npm:zod@4";
import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
} from "../_shared/run-id.ts";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";
const MODEL = "openai/gpt-6-astra";
const RUN_ID_HEADER = "X-Lovable-AIG-Run-ID";

const baseHeaders = {
  ...corsHeaders,
  "Access-Control-Expose-Headers": RUN_ID_HEADER,
  "Content-Type": "application/json",
};

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...baseHeaders, ...extra } });

const BodySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

interface Signal {
  id: string;
  title: string;
  detail?: string;
  severity: number;
  category: string;
  source: string;
}

// ---------- Public DNS checks (Cloudflare DNS-over-HTTPS, free) ----------
async function dnsQuery(name: string, type: "MX" | "TXT"): Promise<string[] | null> {
  try {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
      { headers: { Accept: "application/dns-json" } },
    );
    if (!res.ok) { await res.body?.cancel(); return null; }
    const data = await res.json() as { Status: number; Answer?: { data: string }[] };
    if (data.Status === 3) return []; // NXDOMAIN
    return (data.Answer ?? []).map((a) => a.data.replace(/^"|"$/g, "").replace(/"\s+"/g, ""));
  } catch {
    return null;
  }
}

async function dnsSignals(domain: string): Promise<Signal[]> {
  const [mx, txt, dmarc] = await Promise.all([
    dnsQuery(domain, "MX"),
    dnsQuery(domain, "TXT"),
    dnsQuery(`_dmarc.${domain}`, "TXT"),
  ]);
  const out: Signal[] = [];
  const src = "Public DNS";
  if (mx === null) {
    out.push({ id: "dns-unavailable", title: "DNS lookup unavailable", severity: 0, category: "metadata", source: src });
    return out;
  }
  // A "null MX" ("0 .") explicitly declares that the domain accepts no mail.
  const realMx = mx.filter((r) => !/^\s*0\s+\.\s*$/.test(r));
  if (realMx.length === 0) {
    out.push({ id: "dns-mx-none", title: `No mail servers (MX) for ${domain}`, detail: "This domain cannot receive email, so the address is likely not real or not in use.", severity: 60, category: "metadata", source: src });
  } else {
    out.push({ id: "dns-mx-ok", title: `Mail servers found for ${domain}`, detail: realMx.slice(0, 3).join(", "), severity: 5, category: "metadata", source: src });
  }
  const spf = (txt ?? []).find((t) => t.toLowerCase().startsWith("v=spf1"));
  out.push(spf
    ? { id: "dns-spf-ok", title: "SPF record present", detail: spf.slice(0, 160), severity: 0, category: "metadata", source: src }
    : { id: "dns-spf-none", title: "No SPF record", detail: "The domain does not publish which servers may send its mail, making spoofing easier.", severity: 25, category: "reputation", source: src });
  const dm = (dmarc ?? []).find((t) => t.toLowerCase().startsWith("v=dmarc1"));
  out.push(dm
    ? { id: "dns-dmarc-ok", title: "DMARC policy present", detail: dm.slice(0, 160), severity: 0, category: "metadata", source: src }
    : { id: "dns-dmarc-none", title: "No DMARC policy", detail: "Spoofed mail claiming to be from this domain is less likely to be blocked.", severity: 20, category: "reputation", source: src });
  return out;
}

// ---------- Existing provider checks via osint-analyze ----------
async function providerSignals(email: string, authHeader: string): Promise<Signal[]> {
  const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/osint-analyze`;
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: authHeader, apikey: anon },
      body: JSON.stringify({ input: email, type: "email" }),
    });
    if (!res.ok) {
      await res.body?.cancel();
      return [{ id: "prov-unavailable", title: "Email reputation service unavailable", severity: 0, category: "metadata", source: "Email reputation" }];
    }
    const data = await res.json() as { findings?: Omit<Signal, "source">[] };
    return (data.findings ?? []).map((f) => ({ ...f, source: "Email reputation" }));
  } catch {
    return [{ id: "prov-unavailable", title: "Email reputation service unavailable", severity: 0, category: "metadata", source: "Email reputation" }];
  }
}

// ---------- AI output schema (strict-compatible) ----------
const AssessmentSchema = z.object({
  riskLevel: z.enum(["low", "medium", "high"]),
  confidence: z.number(),
  headline: z.string(),
  summary: z.string(),
  keyFindings: z.array(z.object({
    title: z.string(),
    significance: z.enum(["low", "medium", "high"]),
    explanation: z.string(),
  })),
  nextSteps: z.array(z.object({
    action: z.string(),
    reason: z.string(),
    priority: z.enum(["now", "soon", "later"]),
  })),
  limitations: z.array(z.string()),
});

const INSTRUCTIONS = `You are a cybersecurity OSINT analyst assisting investigators in India.
You receive an email address and a list of signals collected by automated checks.
Write a clear risk assessment of the email address based ONLY on those signals.

Rules:
- Never invent facts. Do not claim data breaches, owners, accounts or locations that are not in the signals.
- If a check was unavailable, say so in "limitations" and lower your confidence.
- No data-breach database was checked unless a signal explicitly says so; note this in "limitations".
- riskLevel: "high" for strong fraud/abuse signals, "medium" for concerning but inconclusive signals, "low" otherwise.
- confidence: an integer 0-100 reflecting how complete and consistent the signals are.
- headline: one sentence, max 20 words. summary: 2-4 sentences in plain, non-technical language.
- keyFindings: 2-6 items, most important first, each grounded in a signal.
- nextSteps: 3-6 concrete, practical actions for the investigator (verification, blocking, reporting, preserving evidence). When relevant, mention reporting at cybercrime.gov.in or calling 1930.
- limitations: 1-4 short items.`;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number.isFinite(n) ? n : 0)));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: baseHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  // --- Auth ---
  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return json({ error: "Please sign in to use this feature." }, 401);
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: claims, error: claimsErr } = await supabase.auth.getClaims(authHeader.slice(7));
  if (claimsErr || !claims?.claims?.sub) return json({ error: "Please sign in to use this feature." }, 401);

  // --- Input ---
  let parsed;
  try {
    parsed = BodySchema.safeParse(await req.json());
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }
  if (!parsed.success) return json({ error: "Please enter a valid email address." }, 400);
  const email = parsed.data.email;
  const domain = email.split("@")[1];

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return json({ error: "AI is not configured for this project." }, 500);

  // --- Collect signals ---
  const [prov, dns] = await Promise.all([providerSignals(email, authHeader), dnsSignals(domain)]);
  const signals = [...prov, ...dns];

  // --- AI summary ---
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req));
  const provider = createOpenAI({
    baseURL: GATEWAY_URL,
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });

  let streamError: unknown = null;
  const result = streamText({
    model: provider.responses(MODEL),
    instructions: INSTRUCTIONS,
    messages: [{
      role: "user",
      content: `Email: ${email}\nDomain: ${domain}\n\nSignals:\n${signals
        .map((s) => `- [${s.source}] ${s.title} (severity ${s.severity}/100, ${s.category})${s.detail ? ": " + s.detail : ""}`)
        .join("\n")}`,
    }],
    output: Output.object({ schema: AssessmentSchema }),
    abortSignal: req.signal,
    onError: ({ error }) => { streamError = error; },
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "medium",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });

  const runId = runIdFetch.getRunId();
  const runHeaders = (): Record<string, string> => {
    const id = runIdFetch.getRunId() ?? runId;
    return id ? { [RUN_ID_HEADER]: id } : {};
  };

  try {
    const out = await result.output;
    const assessment = {
      ...out,
      confidence: clamp(out.confidence),
      keyFindings: out.keyFindings.slice(0, 6),
      nextSteps: out.nextSteps.slice(0, 6),
      limitations: out.limitations.slice(0, 4),
    };
    return json({ email, domain, assessment, signals, generatedAt: new Date().toISOString(), model: MODEL }, 200, runHeaders());
  } catch (err) {
    if (req.signal.aborted) return json({ error: "Request cancelled." }, 499);
    const e = (streamError ?? err) as { statusCode?: number; message?: string; responseBody?: string };
    const status = e?.statusCode;
    let upstreamMsg: string | undefined;
    try { upstreamMsg = e?.responseBody ? JSON.parse(e.responseBody)?.error?.message ?? JSON.parse(e.responseBody)?.message : undefined; } catch { /* ignore */ }
    console.error("osint-email-ai error:", status, e?.message);
    if (status === 402) return json({ error: upstreamMsg ?? "AI credits are used up. Add credits to keep using AI assessments." }, 402, runHeaders());
    if (status === 429) return json({ error: "Too many AI requests right now. Please wait a moment and try again." }, 429, runHeaders());
    if (status === 403) return json({ error: upstreamMsg ?? "AI access is blocked for this workspace." }, 403, runHeaders());
    return json({ error: "The AI assessment could not be generated. Please try again." }, 502, runHeaders());
  }
});
