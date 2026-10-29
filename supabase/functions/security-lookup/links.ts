// "Investigate further" links to well-known public tools.

import type { ExternalLink, QueryType } from "./types.ts";

const e = encodeURIComponent;

export function linksFor(type: QueryType, value: string, extra: { domain?: string; url?: string; e164?: string; country?: string } = {}): ExternalLink[] {
  const L = (label: string, href: string, description: string): ExternalLink => ({ label, href, description });
  switch (type) {
    case "ip":
      return [
        L("VirusTotal", `https://www.virustotal.com/gui/ip-address/${e(value)}`, "Security vendors' verdicts and related files"),
        L("AbuseIPDB", `https://www.abuseipdb.com/check/${e(value)}`, "Abuse reports from other users"),
        L("urlscan.io", `https://urlscan.io/search/#ip:${e(value)}`, "Websites seen hosted on this IP"),
        L("Shodan", `https://www.shodan.io/host/${e(value)}`, "Full banner and service details"),
        L("GreyNoise", `https://viz.greynoise.io/ip/${e(value)}`, "Is this IP mass-scanning the internet?"),
        L("Cisco Talos", `https://talosintelligence.com/reputation_center/lookup?search=${e(value)}`, "Email and web reputation"),
        L("Censys", `https://search.censys.io/hosts/${e(value)}`, "Certificates and services on this host"),
      ];
    case "domain":
    case "url": {
      const d = extra.domain ?? value;
      const out = [
        type === "url" && extra.url
          ? L("VirusTotal", `https://www.virustotal.com/gui/search/${e(e(extra.url))}`, "Scan this exact link with 70+ engines")
          : L("VirusTotal", `https://www.virustotal.com/gui/domain/${e(d)}`, "Security vendors' verdicts and history"),
        L("urlscan.io", `https://urlscan.io/search/#domain:${e(d)}`, "Screenshots and past scans of this site"),
        L("AbuseIPDB", `https://www.abuseipdb.com/check/${e(d)}`, "Abuse reports for the server's IP"),
        L("crt.sh", `https://crt.sh/?q=${e(d)}`, "All certificates ever issued"),
        L("Shodan", `https://www.shodan.io/search?query=hostname%3A${e(d)}`, "Servers answering for this domain"),
        L("WHOIS (who.is)", `https://who.is/whois/${e(d)}`, "Full registration record"),
        L("Google Safe Browsing", `https://transparencyreport.google.com/safe-browsing/search?url=${e(d)}`, "Is it flagged as phishing or malware?"),
        L("Wayback Machine", `https://web.archive.org/web/*/${e(d)}`, "How the site looked in the past"),
      ];
      return out;
    }
    case "email": {
      const d = extra.domain ?? value.split("@")[1];
      return [
        L("Have I Been Pwned", `https://haveibeenpwned.com/`, "Check if this email appeared in data breaches"),
        L("Epieos", `https://epieos.com/?q=${e(value)}`, "Google account and more linked to the email"),
        L("VirusTotal (domain)", `https://www.virustotal.com/gui/domain/${e(d)}`, "Reputation of the email's domain"),
        L("urlscan.io (domain)", `https://urlscan.io/search/#domain:${e(d)}`, "Websites on the email's domain"),
        L("Google search", `https://www.google.com/search?q=%22${e(value)}%22`, "Public pages mentioning this exact email"),
      ];
    }
    case "hash":
      return [
        L("VirusTotal", `https://www.virustotal.com/gui/file/${e(value)}`, "Antivirus verdicts for this file"),
        L("MalwareBazaar", `https://bazaar.abuse.ch/browse.php?search=${value.length === 64 ? "sha256" : value.length === 40 ? "sha1" : "md5"}%3A${e(value)}`, "Known malware samples"),
        L("Hybrid Analysis", `https://www.hybrid-analysis.com/search?query=${e(value)}`, "Sandbox behaviour reports"),
        L("urlscan.io", `https://urlscan.io/search/#hash:${e(value)}`, "Websites that served this file"),
        L("CIRCL hashlookup", `https://hashlookup.circl.lu/lookup/${value.length === 64 ? "sha256" : value.length === 40 ? "sha1" : "md5"}/${e(value)}`, "Raw known-files record"),
      ];
    case "phone": {
      const n = extra.e164 ?? value;
      return [
        L("Truecaller", `https://www.truecaller.com/search/${(extra.country ?? "in").toLowerCase()}/${e(n.replace(/^\+/, ""))}`, "Caller name and spam reports"),
        L("Sanchar Saathi (Chakshu)", "https://sancharsaathi.gov.in/sfc/", "Report fraud calls/SMS to the Government of India"),
        L("WhatsApp", `https://wa.me/${e(n.replace(/^\+/, ""))}`, "See if the number has a WhatsApp profile"),
        L("Google search", `https://www.google.com/search?q=%22${e(n)}%22`, "Public pages and complaints mentioning this number"),
        L("Cyber Crime Portal", "https://cybercrime.gov.in/", "File a complaint or call 1930"),
      ];
    }
    case "instagram":
      return [
        L("Instagram profile", `https://www.instagram.com/${e(value)}/`, "Open the profile"),
        L("Google search", `https://www.google.com/search?q=%22${e(value)}%22`, "Same username on other sites"),
        L("Google site search", `https://www.google.com/search?q=site%3Ainstagram.com+%22${e(value)}%22`, "Comments and mentions on Instagram"),
        L("Report to Instagram", "https://help.instagram.com/contact/636276399721841", "Report a fake or impersonating account"),
        L("Cyber Crime Portal", "https://cybercrime.gov.in/", "File a complaint or call 1930"),
      ];
  }
}
