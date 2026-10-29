// Email → account checks, ported from holehe (github.com/megadose/holehe).
// Like holehe, each module asks a site's public sign-up / sign-in endpoint
// whether the email is already registered. Nothing is sent to the email owner.
// Sites that block or rate-limit us are reported as "Unknown", never guessed.

import { fetchWithTimeout, md5Hex } from "./net.ts";
import type { Highlight, ListItem, Section } from "./types.ts";

type Verdict = { exists: boolean | null; extra?: string; href?: string };
type Module = { site: string; domain: string; check: (email: string) => Promise<Verdict> };

const UNKNOWN: Verdict = { exists: null };

const json = async (res: Response): Promise<unknown> => {
  try { return await res.json(); } catch { return null; }
};

const modules: Module[] = [
  {
    site: "Firefox / Mozilla", domain: "accounts.firefox.com",
    check: async (email) => {
      const res = await fetchWithTimeout("https://api.accounts.firefox.com/v1/account/status", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
      });
      const d = await json(res) as { exists?: boolean } | null;
      return typeof d?.exists === "boolean" ? { exists: d.exists } : UNKNOWN;
    },
  },
  {
    site: "Gravatar / WordPress", domain: "gravatar.com",
    check: async (email) => {
      const hash = await md5Hex(email.trim().toLowerCase());
      const res = await fetchWithTimeout(`https://gravatar.com/${hash}.json`);
      if (res.status === 404) { await res.body?.cancel(); return { exists: false }; }
      if (res.status !== 200) { await res.body?.cancel(); return UNKNOWN; }
      const d = await json(res) as { entry?: { displayName?: string; profileUrl?: string; currentLocation?: string; preferredUsername?: string }[] } | null;
      const e = d?.entry?.[0];
      if (!e) return { exists: true };
      const bits = [e.displayName && `Name: ${e.displayName}`, e.preferredUsername && `Username: ${e.preferredUsername}`, e.currentLocation && `Location: ${e.currentLocation}`].filter(Boolean);
      return { exists: true, extra: bits.join(" · ") || undefined, href: e.profileUrl };
    },
  },
  {
    site: "Duolingo", domain: "duolingo.com",
    check: async (email) => {
      const res = await fetchWithTimeout(`https://www.duolingo.com/2017-06-30/users?email=${encodeURIComponent(email)}&fields=users%7Bid,username%7D`);
      const d = await json(res) as { users?: { username?: string }[] } | null;
      if (!d || !Array.isArray(d.users)) return UNKNOWN;
      if (!d.users.length) return { exists: false };
      const u = d.users[0]?.username;
      return { exists: true, extra: u ? `Username: ${u}` : undefined, href: u ? `https://www.duolingo.com/profile/${u}` : undefined };
    },
  },
  {
    site: "Spotify", domain: "spotify.com",
    check: async (email) => {
      const res = await fetchWithTimeout(`https://spclient.wg.spotify.com/signup/public/v1/account?validate=1&email=${encodeURIComponent(email)}`);
      const d = await json(res) as { status?: number } | null;
      if (d?.status === 20) return { exists: true };
      if (d?.status === 1) return { exists: false };
      return UNKNOWN;
    },
  },
  {
    site: "Chess.com", domain: "chess.com",
    check: async (email) => {
      const res = await fetchWithTimeout(`https://www.chess.com/callback/email/available?email=${encodeURIComponent(email)}`);
      const d = await json(res) as { isEmailAvailable?: boolean } | null;
      return typeof d?.isEmailAvailable === "boolean" ? { exists: !d.isEmailAvailable } : UNKNOWN;
    },
  },
  {
    site: "Adobe", domain: "adobe.com",
    check: async (email) => {
      const res = await fetchWithTimeout("https://auth.services.adobe.com/signin/v2/users/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-IMS-ClientId": "adobedotcom2" },
        body: JSON.stringify({ username: email, usernameType: "EMAIL" }),
      });
      const d = await json(res);
      if (!Array.isArray(d)) return UNKNOWN;
      if (!d.length) return { exists: false };
      const methods = (d[0] as { authenticationMethods?: { id: string }[] })?.authenticationMethods?.map((m) => m.id) ?? [];
      return { exists: true, extra: methods.length ? `Sign-in methods: ${methods.join(", ")}` : undefined };
    },
  },
  {
    site: "LastPass", domain: "lastpass.com",
    check: async (email) => {
      const res = await fetchWithTimeout(`https://lastpass.com/create_account.php?check=avail&skipcontent=1&mistype=1&username=${encodeURIComponent(email)}`);
      const t = (await res.text()).trim();
      if (t === "no") return { exists: true };
      if (t === "ok" || t === "emailinvalid") return { exists: false };
      return UNKNOWN;
    },
  },
];

export async function holeheChecks(email: string, highlights: Highlight[]): Promise<Section> {
  const results = await Promise.all(
    modules.map(async (m) => {
      try { return { m, v: await m.check(email) }; } catch { return { m, v: UNKNOWN }; }
    }),
  );
  const list: ListItem[] = results
    .sort((a, b) => Number(b.v.exists === true) - Number(a.v.exists === true))
    .map(({ m, v }) => ({
      title: m.site,
      subtitle: v.extra ?? m.domain,
      badge: v.exists === true ? "Registered" : v.exists === false ? "Not registered" : "Unknown",
      tone: v.exists === true ? "warn" : v.exists === false ? "muted" : "muted",
      href: v.href,
    }));
  const found = results.filter((r) => r.v.exists === true).length;
  const known = results.filter((r) => r.v.exists !== null).length;
  if (found) highlights.push({ tone: "warn", text: `This email is registered on ${found} of ${known} checked sites — it is a real, actively used address.` });
  return {
    id: "holehe",
    title: "Account checks (holehe method)",
    source: "Public sign-up / sign-in endpoints",
    status: known ? "ok" : "unavailable",
    note: known
      ? `Checked ${modules.length} sites; ${found} registered, ${known - found} not registered, ${modules.length - known} could not be checked. The owner is not notified.`
      : "None of the sites answered — they may be blocking automated checks right now.",
    list,
  };
}
