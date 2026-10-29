// Individual lookups. Each returns one Section and never throws:
// failures become status "unavailable", no data becomes status "empty".

import { dns, getJson } from "./net.ts";
import { empty, unavailable, type Highlight, type ListItem, type Row, type Section } from "./types.ts";

const fmtDate = (s?: string) => {
  if (!s) return "";
  const d = new Date(s);
  return isNaN(d.getTime()) ? s : d.toISOString().slice(0, 10);
};

// ---------------------------------------------------------------- RDAP (WHOIS)

interface RdapEntity {
  roles?: string[];
  handle?: string;
  vcardArray?: [string, [string, Record<string, unknown>, string, unknown][]];
  entities?: RdapEntity[];
}
interface RdapEvent { eventAction: string; eventDate: string }

const vcardField = (e: RdapEntity, field: string): string | undefined => {
  const entry = e.vcardArray?.[1]?.find((v) => v[0] === field);
  if (!entry) return undefined;
  if (field === "adr") {
    const label = (entry[1] as { label?: string })?.label;
    if (label) return label.replace(/\n/g, ", ");
    const parts = Array.isArray(entry[3]) ? (entry[3] as unknown[]).flat().filter(Boolean) : [];
    return parts.join(", ") || undefined;
  }
  return typeof entry[3] === "string" ? entry[3] : undefined;
};

const flattenEntities = (list: RdapEntity[] = []): RdapEntity[] =>
  list.flatMap((e) => [e, ...flattenEntities(e.entities)]);

const findRole = (ents: RdapEntity[], role: string) => ents.find((e) => e.roles?.includes(role));

const eventDate = (events: RdapEvent[] = [], action: string) =>
  events.find((e) => e.eventAction === action)?.eventDate;

export async function whoisIp(ip: string): Promise<Section> {
  const src = "RDAP (regional internet registry WHOIS)";
  const r = await getJson<Record<string, unknown>>(`https://rdap.org/ip/${encodeURIComponent(ip)}`, {
    headers: { Accept: "application/rdap+json" },
  });
  if (!r) return unavailable("whois", "WHOIS / network owner", src, "The WHOIS service did not respond.");
  if (r.status === 404 || !r.data) return empty("whois", "WHOIS / network owner", src, "No WHOIS record found for this IP.");
  const d = r.data as {
    name?: string; handle?: string; startAddress?: string; endAddress?: string; country?: string;
    type?: string; events?: RdapEvent[]; entities?: RdapEntity[];
  };
  const ents = flattenEntities(d.entities);
  const registrant = findRole(ents, "registrant") ?? findRole(ents, "administrative");
  const abuse = findRole(ents, "abuse");
  const rows: Row[] = [];
  if (registrant) rows.push({ label: "Organisation", value: vcardField(registrant, "fn") ?? registrant.handle ?? "—" });
  if (d.name) rows.push({ label: "Network name", value: d.name });
  if (d.startAddress && d.endAddress) rows.push({ label: "Address range", value: `${d.startAddress} – ${d.endAddress}` });
  if (d.country) rows.push({ label: "Country", value: d.country });
  if (d.type) rows.push({ label: "Allocation type", value: d.type });
  if (d.handle) rows.push({ label: "Handle", value: d.handle });
  const regAddr = registrant && vcardField(registrant, "adr");
  if (regAddr) rows.push({ label: "Registered address", value: regAddr });
  const abuseEmail = abuse && vcardField(abuse, "email");
  if (abuseEmail) rows.push({ label: "Abuse contact", value: abuseEmail, href: `mailto:${abuseEmail}` });
  const reg = eventDate(d.events, "registration");
  const chg = eventDate(d.events, "last changed");
  if (reg) rows.push({ label: "Registered", value: fmtDate(reg) });
  if (chg) rows.push({ label: "Last changed", value: fmtDate(chg) });
  return { id: "whois", title: "WHOIS / network owner", source: src, status: rows.length ? "ok" : "empty", rows };
}

export async function whoisDomain(domain: string, highlights: Highlight[]): Promise<Section> {
  const src = "RDAP (domain registry WHOIS)";
  const r = await getJson<Record<string, unknown>>(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
    headers: { Accept: "application/rdap+json" },
  });
  if (!r) return unavailable("whois", "WHOIS / registration", src, "The WHOIS service did not respond.");
  if (r.status === 404 || !r.data) {
    return empty("whois", "WHOIS / registration", src, "No registration record found. The domain may not exist, or its registry does not publish RDAP data.");
  }
  const d = r.data as {
    ldhName?: string; status?: string[]; events?: RdapEvent[]; entities?: RdapEntity[];
    nameservers?: { ldhName?: string }[];
  };
  const ents = flattenEntities(d.entities);
  const registrar = findRole(ents, "registrar");
  const registrant = findRole(ents, "registrant");
  const abuse = findRole(ents, "abuse");
  const created = eventDate(d.events, "registration");
  const expires = eventDate(d.events, "expiration");
  const updated = eventDate(d.events, "last changed");
  const rows: Row[] = [];
  if (registrar) rows.push({ label: "Registrar", value: vcardField(registrar, "fn") ?? registrar.handle ?? "—" });
  const regName = registrant && (vcardField(registrant, "org") ?? vcardField(registrant, "fn"));
  rows.push({ label: "Registrant", value: regName && !/redacted/i.test(regName) ? regName : "Hidden (privacy protected)" });
  if (created) {
    const ageDays = Math.floor((Date.now() - new Date(created).getTime()) / 86_400_000);
    rows.push({ label: "Created", value: `${fmtDate(created)} (${ageDays >= 365 ? `${Math.floor(ageDays / 365)} yr` : `${ageDays} days`} old)` });
    if (ageDays >= 0 && ageDays < 30) highlights.push({ tone: "danger", text: `Domain was registered only ${ageDays} days ago — very new domains are common in scams.` });
    else if (ageDays >= 0 && ageDays < 180) highlights.push({ tone: "warn", text: `Domain is less than 6 months old (${ageDays} days).` });
  }
  if (expires) rows.push({ label: "Expires", value: fmtDate(expires) });
  if (updated) rows.push({ label: "Last changed", value: fmtDate(updated) });
  if (d.status?.length) rows.push({ label: "Status", value: d.status.join(", ") });
  const ns = (d.nameservers ?? []).map((n) => n.ldhName?.toLowerCase()).filter(Boolean);
  if (ns.length) rows.push({ label: "Name servers", value: ns.join(", ") });
  const abuseEmail = abuse && vcardField(abuse, "email");
  if (abuseEmail) rows.push({ label: "Abuse contact", value: abuseEmail, href: `mailto:${abuseEmail}` });
  return { id: "whois", title: "WHOIS / registration", source: src, status: "ok", rows };
}

// ---------------------------------------------------------------- Shodan

export async function shodanInternetDb(ip: string, highlights: Highlight[]): Promise<Section> {
  const src = "Shodan InternetDB (free)";
  const title = `Shodan — open ports & vulnerabilities (${ip})`;
  const r = await getJson<{ ports?: number[]; hostnames?: string[]; tags?: string[]; vulns?: string[]; cpes?: string[]; detail?: string }>(
    `https://internetdb.shodan.io/${encodeURIComponent(ip)}`,
  );
  if (!r) return unavailable("shodan", title, src, "Shodan did not respond.");
  if (r.status === 404) return empty("shodan", title, src, "Shodan has not seen any open services on this IP.");
  if (r.status !== 200 || !r.data) return unavailable("shodan", title, src, `Shodan returned an error (${r.status}).`);
  const d = r.data;
  const rows: Row[] = [
    { label: "Open ports", value: d.ports?.length ? d.ports.join(", ") : "None seen" },
  ];
  if (d.hostnames?.length) rows.push({ label: "Hostnames", value: d.hostnames.slice(0, 10).join(", ") });
  if (d.tags?.length) rows.push({ label: "Tags", value: d.tags.join(", ") });
  if (d.cpes?.length) rows.push({ label: "Software seen", value: d.cpes.slice(0, 10).join(", ") });
  const list: ListItem[] = (d.vulns ?? []).slice(0, 25).map((cve) => ({
    title: cve,
    badge: "Known vulnerability",
    tone: "danger",
    href: `https://nvd.nist.gov/vuln/detail/${cve}`,
  }));
  if (d.vulns?.length) highlights.push({ tone: "danger", text: `Shodan lists ${d.vulns.length} known vulnerabilit${d.vulns.length === 1 ? "y" : "ies"} (CVEs) on ${ip}.` });
  if (d.tags?.some((t) => /malware|c2|compromised|botnet/i.test(t))) highlights.push({ tone: "danger", text: `Shodan tags ${ip} as: ${d.tags.join(", ")}.` });
  return { id: "shodan", title, source: src, status: "ok", rows, list };
}

// ---------------------------------------------------------------- IP geo + rDNS

export async function geoIp(ip: string): Promise<Section> {
  const src = "ipwho.is (free IP geolocation)";
  const r = await getJson<{
    success?: boolean; message?: string; type?: string; country?: string; region?: string; city?: string;
    connection?: { asn?: number; org?: string; isp?: string; domain?: string }; timezone?: { id?: string };
  }>(`https://ipwho.is/${encodeURIComponent(ip)}`);
  if (!r || r.status !== 200 || !r.data) return unavailable("geo", "Location & network", src, "The geolocation service did not respond.");
  const d = r.data;
  if (!d.success) return empty("geo", "Location & network", src, d.message ?? "No location data (private or reserved IP).");
  const rows: Row[] = [
    { label: "Approx. location", value: [d.city, d.region, d.country].filter(Boolean).join(", ") || "—" },
  ];
  if (d.connection?.isp) rows.push({ label: "ISP", value: d.connection.isp });
  if (d.connection?.org) rows.push({ label: "Organisation", value: d.connection.org });
  if (d.connection?.asn) rows.push({ label: "ASN", value: `AS${d.connection.asn}` });
  if (d.connection?.domain) rows.push({ label: "Network domain", value: d.connection.domain });
  if (d.timezone?.id) rows.push({ label: "Time zone", value: d.timezone.id });
  return { id: "geo", title: "Location & network", source: src, status: "ok", rows, note: "IP locations are approximate — usually the ISP's city, not a home address." };
}

const reverseName = (ip: string): string => {
  if (ip.includes(".")) return ip.split(".").reverse().join(".") + ".in-addr.arpa";
  // Expand IPv6 to 32 nibbles.
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = [...h, ...Array(8 - h.length - t.length).fill("0"), ...t].map((g) => g.padStart(4, "0")).join("");
  return full.split("").reverse().join(".") + ".ip6.arpa";
};

export async function reverseDns(ip: string): Promise<Row | null> {
  const ptr = await dns(reverseName(ip), "PTR");
  if (!ptr?.length) return null;
  return { label: "Reverse DNS", value: ptr.map((p) => p.replace(/\.$/, "")).join(", ") };
}

// ---------------------------------------------------------------- DNS

export async function dnsRecords(domain: string, highlights: Highlight[]): Promise<{ section: Section; ips: string[] }> {
  const src = "Cloudflare DNS-over-HTTPS";
  const [a, aaaa, mx, ns, txt, dmarc, caa, cname] = await Promise.all([
    dns(domain, "A"), dns(domain, "AAAA"), dns(domain, "MX"), dns(domain, "NS"),
    dns(domain, "TXT"), dns(`_dmarc.${domain}`, "TXT"), dns(domain, "CAA"), dns(domain, "CNAME"),
  ]);
  if (a === null && mx === null && ns === null) {
    return { section: unavailable("dns", "DNS records", src, "DNS lookups failed."), ips: [] };
  }
  const rows: Row[] = [];
  const add = (label: string, v: string[] | null, map = (s: string) => s.replace(/\.$/, "")) => {
    if (v?.length) rows.push({ label, value: v.map(map).join(", ") });
  };
  add("CNAME", cname);
  add("A (IPv4)", a);
  add("AAAA (IPv6)", aaaa);
  add("Mail servers (MX)", mx);
  add("Name servers (NS)", ns);
  add("CAA", caa);
  const spf = (txt ?? []).find((t) => t.toLowerCase().startsWith("v=spf1"));
  const dm = (dmarc ?? []).find((t) => t.toLowerCase().startsWith("v=dmarc1"));
  rows.push({ label: "SPF", value: spf ?? "Not published" });
  rows.push({ label: "DMARC", value: dm ?? "Not published" });
  const otherTxt = (txt ?? []).filter((t) => t !== spf).slice(0, 8);
  if (otherTxt.length) rows.push({ label: "Other TXT", value: otherTxt.join(" | ") });

  if (!a?.length && !aaaa?.length && !cname?.length && !mx?.length) {
    highlights.push({ tone: "warn", text: `${domain} has no website or mail records — it may not be in use.` });
  }
  if (mx?.length && !dm) highlights.push({ tone: "warn", text: "No DMARC policy — emails pretending to be from this domain are harder to block." });
  return {
    section: { id: "dns", title: "DNS records", source: src, status: rows.length ? "ok" : "empty", rows },
    ips: (a ?? []).filter((x) => /^\d+\.\d+\.\d+\.\d+$/.test(x)),
  };
}

export async function emailDomainDns(domain: string, highlights: Highlight[]): Promise<Section> {
  const src = "Cloudflare DNS-over-HTTPS";
  const [mx, txt, dmarc] = await Promise.all([dns(domain, "MX"), dns(domain, "TXT"), dns(`_dmarc.${domain}`, "TXT")]);
  if (mx === null) return unavailable("email-dns", "Email domain setup", src, "DNS lookups failed.");
  const realMx = mx.filter((r) => !/^\s*0\s+\.\s*$/.test(r));
  const spf = (txt ?? []).find((t) => t.toLowerCase().startsWith("v=spf1"));
  const dm = (dmarc ?? []).find((t) => t.toLowerCase().startsWith("v=dmarc1"));
  if (!realMx.length) highlights.push({ tone: "danger", text: `${domain} has no mail servers — this address cannot receive email.` });
  return {
    id: "email-dns",
    title: "Email domain setup",
    source: src,
    status: "ok",
    rows: [
      { label: "Mail servers (MX)", value: realMx.length ? realMx.map((m) => m.replace(/\.$/, "")).join(", ") : "None — cannot receive mail" },
      { label: "SPF", value: spf ?? "Not published" },
      { label: "DMARC", value: dm ?? "Not published" },
    ],
  };
}

// ---------------------------------------------------------------- Certificates

interface CertSpotterIssuance {
  dns_names?: string[]; not_before?: string; not_after?: string;
  issuer?: { friendly_name?: string; name?: string }; cert_sha256?: string;
}
interface CrtShEntry { issuer_name?: string; name_value?: string; not_before?: string; not_after?: string; id?: number }

export async function certificates(domain: string, highlights: Highlight[]): Promise<Section> {
  const title = "TLS certificates (Certificate Transparency)";
  const now = Date.now();
  const toItems = (certs: { names: string[]; issuer: string; from?: string; to?: string; href?: string }[]): ListItem[] =>
    certs
      .sort((x, y) => (y.from ?? "").localeCompare(x.from ?? ""))
      .slice(0, 12)
      .map((c) => {
        const expired = c.to ? new Date(c.to).getTime() < now : false;
        return {
          title: c.names.slice(0, 4).join(", ") + (c.names.length > 4 ? ` +${c.names.length - 4} more` : ""),
          subtitle: `${c.issuer} · ${fmtDate(c.from)} → ${fmtDate(c.to)}`,
          badge: expired ? "Expired" : "Valid",
          tone: expired ? "muted" : "ok",
          href: c.href,
        };
      });

  const sub = (names: string[][]) => {
    const all = new Set(names.flat().map((n) => n.toLowerCase().replace(/^\*\./, "")));
    all.delete(domain);
    return [...all].filter((n) => n.endsWith(`.${domain}`));
  };

  // 1) Cert Spotter (fast, free, rate-limited)
  const cs = await getJson<CertSpotterIssuance[]>(
    `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}&include_subdomains=true&expand=dns_names&expand=issuer`,
    {}, 9000,
  );
  if (cs && cs.status === 200 && Array.isArray(cs.data)) {
    if (!cs.data.length) return empty("certs", title, "Cert Spotter", "No certificates have been logged for this domain — legitimate websites almost always have one.");
    const certs = cs.data.map((c) => ({
      names: c.dns_names ?? [], issuer: c.issuer?.friendly_name ?? c.issuer?.name ?? "Unknown issuer",
      from: c.not_before, to: c.not_after,
      href: c.cert_sha256 ? `https://crt.sh/?q=${c.cert_sha256}` : undefined,
    }));
    const subs = sub(certs.map((c) => c.names));
    const first = certs.map((c) => c.from).filter(Boolean).sort()[0];
    const rows: Row[] = [{ label: "Certificates found", value: String(certs.length) }];
    if (first) rows.push({ label: "First certificate", value: fmtDate(first) });
    if (subs.length) rows.push({ label: "Subdomains seen", value: subs.slice(0, 25).join(", ") + (subs.length > 25 ? ` +${subs.length - 25} more` : "") });
    if (first && now - new Date(first).getTime() < 30 * 86_400_000) {
      highlights.push({ tone: "warn", text: "The first certificate for this domain was issued in the last 30 days." });
    }
    return { id: "certs", title, source: "Cert Spotter", status: "ok", rows, list: toItems(certs) };
  }

  // 2) crt.sh fallback (slower)
  const crt = await getJson<CrtShEntry[]>(
    `https://crt.sh/?q=${encodeURIComponent(domain)}&output=json&exclude=expired`, {}, 14000,
  );
  if (crt && crt.status === 200 && Array.isArray(crt.data)) {
    if (!crt.data.length) return empty("certs", title, "crt.sh", "No currently valid certificates were found for this domain.");
    const certs = crt.data.map((c) => ({
      names: (c.name_value ?? "").split("\n").filter(Boolean),
      issuer: (c.issuer_name ?? "").match(/CN=([^,]+)/)?.[1] ?? c.issuer_name ?? "Unknown issuer",
      from: c.not_before, to: c.not_after,
      href: c.id ? `https://crt.sh/?id=${c.id}` : undefined,
    }));
    const subs = sub(certs.map((c) => c.names));
    const rows: Row[] = [{ label: "Valid certificates", value: String(certs.length) }];
    if (subs.length) rows.push({ label: "Subdomains seen", value: subs.slice(0, 25).join(", ") });
    return { id: "certs", title, source: "crt.sh", status: "ok", rows, list: toItems(certs) };
  }
  return unavailable("certs", title, "Cert Spotter / crt.sh", "Certificate logs did not respond. Try the crt.sh link below.");
}

// ---------------------------------------------------------------- Known files (hash)

export async function hashLookup(hash: string, highlights: Highlight[]): Promise<Section> {
  const src = "CIRCL hashlookup (NSRL & known-software database)";
  const title = "Known-files database";
  const algo = hash.length === 32 ? "md5" : hash.length === 40 ? "sha1" : "sha256";
  const r = await getJson<Record<string, unknown>>(`https://hashlookup.circl.lu/lookup/${algo}/${hash}`, {
    headers: { Accept: "application/json" },
  });
  if (!r) return unavailable("hashlookup", title, src, "The known-files database did not respond.");
  if (r.status === 404) {
    return empty("hashlookup", title, src, "This hash is not in the known-good software database. That does not mean the file is malicious — check VirusTotal and MalwareBazaar below.");
  }
  if (r.status !== 200 || !r.data) return unavailable("hashlookup", title, src, `Lookup failed (${r.status}).`);
  const d = r.data as Record<string, unknown>;
  const str = (k: string) => (d[k] != null ? String(d[k]) : undefined);
  const rows: Row[] = [];
  const push = (label: string, v?: string) => { if (v) rows.push({ label, value: v }); };
  push("File name", str("FileName"));
  const size = Number(d.FileSize);
  push("File size", Number.isFinite(size) && size > 0 ? `${size.toLocaleString()} bytes` : undefined);
  push("MD5", str("MD5"));
  push("SHA-1", str("SHA-1"));
  push("SHA-256", str("SHA-256"));
  const prod = d.ProductCode as { ProductName?: string; MfgCode?: string; ProductVersion?: string } | undefined;
  push("Product", prod?.ProductName ? `${prod.ProductName}${prod.ProductVersion ? " " + prod.ProductVersion : ""}` : undefined);
  push("Database source", str("source") ?? str("db"));
  push("Trust score", d["hashlookup:trust"] != null ? `${d["hashlookup:trust"]}/100` : undefined);
  const malicious = d.KnownMalicious != null;
  if (malicious) {
    push("Known malicious", str("KnownMalicious"));
    highlights.push({ tone: "danger", text: `This hash is flagged as known malicious (${str("KnownMalicious")}).` });
  } else {
    highlights.push({ tone: "ok", text: "This hash matches a known, catalogued software file." });
  }
  return { id: "hashlookup", title, source: src, status: "ok", rows };
}

// ---------------------------------------------------------------- Existing provider checks

/** Calls our own osint-analyze function (Abstract / IPQS / Safe Browsing). */
export async function providerCheck(
  input: string, type: "email" | "phone" | "url", authHeader: string, title: string, highlights: Highlight[],
): Promise<Section> {
  const src = type === "email" ? "Abstract email validation" : type === "phone" ? "IPQualityScore" : "Google Safe Browsing";
  const r = await getJson<{ findings?: { id: string; title: string; detail?: string; severity: number }[]; error?: string }>(
    `${Deno.env.get("SUPABASE_URL")}/functions/v1/osint-analyze`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: authHeader, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
      body: JSON.stringify({ input, type }),
    },
    15000,
  );
  if (!r || r.status !== 200 || !r.data?.findings) {
    return unavailable(`provider-${type}`, title, src, "This service is unavailable right now (it may need a valid API key in Integration Settings).");
  }
  const list: ListItem[] = r.data.findings
    .filter((f) => !/unavailable/i.test(f.title))
    .map((f) => ({
      title: f.title,
      subtitle: f.detail,
      tone: f.severity >= 70 ? "danger" : f.severity >= 35 ? "warn" : "ok",
    }));
  if (!list.length) return unavailable(`provider-${type}`, title, src, "This service is unavailable right now (it may need a valid API key in Integration Settings).");
  for (const f of r.data.findings) if (f.severity >= 70) highlights.push({ tone: "danger", text: f.title });
  return { id: `provider-${type}`, title, source: src, status: "ok", list };
}
