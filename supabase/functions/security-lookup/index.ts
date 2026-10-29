// Edge function: Security Tools Hub lookup.
// One search box → detect IP / domain / URL / email / hash / phone / Instagram
// username → run free public lookups (WHOIS/RDAP, DNS, Shodan InternetDB,
// Certificate Transparency, CIRCL known-files, holehe-style account checks,
// Osintgram-style public Instagram profile) in parallel → normalized sections.

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@4";
import { detectQuery } from "./detect.ts";
import {
  certificates, dnsRecords, emailDomainDns, geoIp, hashLookup, providerCheck, reverseDns, shodanInternetDb,
  whoisDomain, whoisIp,
} from "./lookups.ts";
import { holeheChecks } from "./holehe.ts";
import { instagramLookup } from "./instagram.ts";
import { phoneInfo } from "./phone.ts";
import { linksFor } from "./links.ts";
import type { Highlight, LookupResult, Section } from "./types.ts";

const headers = { ...corsHeaders, "Content-Type": "application/json" };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

const BodySchema = z.object({
  query: z.string().trim().min(1).max(500),
  type: z.enum(["auto", "ip", "domain", "url", "email", "hash", "phone", "instagram"]).default("auto"),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return json({ error: "Please sign in to use this feature." }, 401);
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: claims, error: claimsErr } = await supabase.auth.getClaims(authHeader.slice(7));
  if (claimsErr || !claims?.claims?.sub) return json({ error: "Please sign in to use this feature." }, 401);

  let body;
  try {
    body = BodySchema.safeParse(await req.json());
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }
  if (!body.success) return json({ error: "Please enter something to look up (max 500 characters)." }, 400);

  const detected = detectQuery(body.data.query, body.data.type);
  if ("error" in detected) return json({ error: detected.error }, 400);
  const { type, value } = detected;

  const highlights: Highlight[] = [];
  let sections: Section[] = [];
  let linkExtra: Parameters<typeof linksFor>[2] = {};

  try {
    switch (type) {
      case "ip": {
        const [whois, geo, shodan, ptr] = await Promise.all([
          whoisIp(value), geoIp(value), shodanInternetDb(value, highlights), reverseDns(value),
        ]);
        if (ptr && geo.rows) geo.rows.unshift(ptr);
        sections = [shodan, geo, whois];
        break;
      }
      case "domain":
      case "url": {
        const domain = detected.domain!;
        linkExtra = { domain, url: type === "url" ? value : undefined };
        const [dnsRes, whois, certs, sb] = await Promise.all([
          dnsRecords(domain, highlights),
          whoisDomain(domain, highlights),
          certificates(domain, highlights),
          providerCheck(type === "url" ? value : `https://${domain}/`, "url", authHeader, "Phishing & malware check", highlights),
        ]);
        sections = [sb, dnsRes.section, whois, certs];
        if (dnsRes.ips[0]) sections.push(await shodanInternetDb(dnsRes.ips[0], highlights));
        break;
      }
      case "email": {
        const domain = value.split("@")[1];
        linkExtra = { domain };
        const [accounts, edns, whois, prov] = await Promise.all([
          holeheChecks(value, highlights),
          emailDomainDns(domain, highlights),
          whoisDomain(domain, highlights),
          providerCheck(value, "email", authHeader, "Email validity & reputation", highlights),
        ]);
        sections = [accounts, prov, edns, whois];
        break;
      }
      case "hash": {
        sections = [await hashLookup(value, highlights)];
        break;
      }
      case "phone": {
        const p = phoneInfo(value, highlights);
        linkExtra = { e164: p.e164, country: p.country };
        sections = [p.section];
        if (p.e164) sections.push(await providerCheck(p.e164, "phone", authHeader, "Spam & fraud reputation", highlights));
        break;
      }
      case "instagram": {
        sections = await instagramLookup(value, highlights);
        break;
      }
    }
  } catch (err) {
    console.error("security-lookup failed:", type, err instanceof Error ? err.message : err);
    return json({ error: "The lookup failed unexpectedly. Please try again." }, 500);
  }

  const result: LookupResult = {
    query: body.data.query,
    type,
    normalized: value,
    sections,
    highlights,
    links: linksFor(type, value, linkExtra),
    generatedAt: new Date().toISOString(),
  };
  return json(result);
});
