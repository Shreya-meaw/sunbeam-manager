/**
 * USERNAME engine — probe N platforms in parallel, build OsintReport.
 * Replace PLATFORMS with your real list (~30 entries is a good baseline).
 */
import { createHash } from "node:crypto";

const PLATFORMS: Array<{ name: string; url: (u: string) => string }> = [
  { name: "GitHub",   url: u => `https://github.com/${u}` },
  { name: "Twitter",  url: u => `https://twitter.com/${u}` },
  { name: "Instagram",url: u => `https://instagram.com/${u}` },
  { name: "Reddit",   url: u => `https://reddit.com/user/${u}` },
  // ...add more
];

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export const runUsername = async (username: string) => {
  const probes = await Promise.allSettled(
    PLATFORMS.map(async (p) => {
      const url = p.url(username);
      const res = await fetch(url, { method: "HEAD", redirect: "follow" });
      return { name: p.name, url, found: res.status === 200 };
    }),
  );

  const hits = probes
    .filter((r): r is PromiseFulfilledResult<{name:string;url:string;found:boolean}> => r.status === "fulfilled")
    .map(r => r.value)
    .filter(v => v.found);

  const score = Math.min(100, hits.length * 8);
  const payload = JSON.stringify(hits);

  return {
    input: username,
    inputType: "username" as const,
    score,
    level: score >= 70 ? "high" : score >= 40 ? "medium" : "low",
    explanation: `Found ${hits.length} matching account(s) across ${PLATFORMS.length} platforms.`,
    findings: hits.map((h, i) => ({
      id: `un-${i}`,
      title: `Account on ${h.name}`,
      severity: 30,
      source: h.url,
      category: "footprint" as const,
    })),
    evidence: [{
      timestamp: new Date().toISOString(),
      label: "Username probe results",
      payload,
      sha256: sha(payload),
    }],
    sources: hits.map(h => h.url),
    generatedAt: new Date().toISOString(),
    engineVersion: "username/1.0.0",
  };
};
