/**
 * EMAIL engine stub — wire HIBP + DNS MX + disposable list here.
 */
import { createHash } from "node:crypto";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export const runEmail = async (email: string) => {
  // TODO: call HIBP — `https://haveibeenpwned.com/api/v3/breachedaccount/${email}`
  //       header `hibp-api-key: ${process.env.HIBP_API_KEY}`
  // TODO: dns.promises.resolveMx(domain)
  // TODO: check domain against disposable-domain blocklist

  const breaches: string[] = [];
  const score = breaches.length * 25;
  const payload = JSON.stringify({ email, breaches });

  return {
    input: email,
    inputType: "email" as const,
    score,
    level: score >= 70 ? "high" : score >= 40 ? "medium" : "low",
    explanation: breaches.length ? `Found in ${breaches.length} breach(es).` : "No known breaches.",
    findings: breaches.map((b, i) => ({
      id: `em-${i}`, title: `Breach: ${b}`, severity: 60, category: "breach" as const,
    })),
    evidence: [{
      timestamp: new Date().toISOString(),
      label: "Breach lookup",
      payload, sha256: sha(payload),
    }],
    sources: [],
    generatedAt: new Date().toISOString(),
    engineVersion: "email/1.0.0",
  };
};
