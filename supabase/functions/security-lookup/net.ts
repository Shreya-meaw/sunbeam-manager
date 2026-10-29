// Network helpers: fetch with timeout, DNS-over-HTTPS.

export const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 9000): Promise<Response> {
  return await fetch(url, {
    ...init,
    headers: { "User-Agent": UA, ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(ms),
  });
}

/** Fetch JSON; returns { status, data } or null on network error / timeout. */
export async function getJson<T = unknown>(
  url: string,
  init: RequestInit = {},
  ms = 9000,
): Promise<{ status: number; data: T | null } | null> {
  try {
    const res = await fetchWithTimeout(url, init, ms);
    const text = await res.text();
    let data: T | null = null;
    try { data = JSON.parse(text) as T; } catch { data = null; }
    return { status: res.status, data };
  } catch {
    return null;
  }
}

export type DnsType = "A" | "AAAA" | "MX" | "NS" | "TXT" | "CAA" | "PTR" | "CNAME" | "SOA";

/** Cloudflare DNS-over-HTTPS. Returns [] for NXDOMAIN/no records, null on failure. */
export async function dns(name: string, type: DnsType): Promise<string[] | null> {
  const r = await getJson<{ Status: number; Answer?: { type: number; data: string }[] }>(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
    { headers: { Accept: "application/dns-json" } },
    6000,
  );
  if (!r || r.status !== 200 || !r.data) return null;
  if (r.data.Status === 3) return [];
  const typeCode: Record<DnsType, number> = { A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, CAA: 257 };
  return (r.data.Answer ?? [])
    .filter((a) => a.type === typeCode[type])
    .map((a) => (type === "TXT" ? a.data.replace(/^"|"$/g, "").replace(/"\s+"/g, "") : a.data));
}

export async function md5Hex(input: string): Promise<string> {
  // Web Crypto has no MD5; tiny implementation for Gravatar hashes.
  const { createHash } = await import("node:crypto");
  return createHash("md5").update(input).digest("hex");
}
