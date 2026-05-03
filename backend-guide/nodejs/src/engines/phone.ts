/**
 * PHONE engine stub — Numverify (or alternative) lookup.
 */
import { createHash } from "node:crypto";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export const runPhone = async (phone: string) => {
  // TODO: GET http://apilayer.net/api/validate?access_key=...&number=...
  const payload = JSON.stringify({ phone });
  return {
    input: phone,
    inputType: "phone" as const,
    score: 0,
    level: "low" as const,
    explanation: "Phone metadata lookup not yet wired.",
    findings: [],
    evidence: [{
      timestamp: new Date().toISOString(),
      label: "Phone lookup",
      payload, sha256: sha(payload),
    }],
    sources: [],
    generatedAt: new Date().toISOString(),
    engineVersion: "phone/1.0.0",
  };
};
