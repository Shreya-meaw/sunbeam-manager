// Instagram profile intelligence, modelled on Osintgram (github.com/datalux/osintgram).
// Osintgram logs in with an Instagram account to pull followers, their emails/phones,
// stories, etc. We deliberately do NOT do that: it needs a real Instagram login and
// harvests data about third parties. Instead we run Osintgram's no-login equivalents
// ("info", "propic", and post analysis — captions, hashtags, locations, tagged users,
// likes/comments) on whatever Instagram serves publicly.

import { fetchWithTimeout, getJson } from "./net.ts";
import { empty, unavailable, type Highlight, type ListItem, type Row, type Section } from "./types.ts";

const IG_APP_ID = "936619743392459";

const decode = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#039;/g, "'");

interface IgNode {
  __typename?: string; shortcode?: string; taken_at_timestamp?: number; is_video?: boolean;
  edge_liked_by?: { count: number }; edge_media_preview_like?: { count: number };
  edge_media_to_comment?: { count: number };
  edge_media_to_caption?: { edges: { node: { text: string } }[] };
  location?: { name?: string } | null;
  edge_media_to_tagged_user?: { edges: { node: { user: { username: string } } }[] };
}
interface IgUser {
  id?: string; username?: string; full_name?: string; biography?: string; external_url?: string;
  is_private?: boolean; is_verified?: boolean; is_business_account?: boolean; is_professional_account?: boolean;
  business_category_name?: string; category_name?: string; business_email?: string; business_phone_number?: string;
  profile_pic_url_hd?: string; edge_followed_by?: { count: number }; edge_follow?: { count: number };
  edge_owner_to_timeline_media?: { count: number; edges: { node: IgNode }[] };
  bio_links?: { url: string; title?: string }[];
}

function fromApi(u: IgUser, highlights: Highlight[]): Section[] {
  const rows: Row[] = [];
  const push = (label: string, v?: string | number | null, href?: string) => {
    if (v !== undefined && v !== null && v !== "") rows.push({ label, value: String(v), href });
  };
  push("Username", `@${u.username}`, `https://www.instagram.com/${u.username}/`);
  push("Full name", u.full_name);
  push("User ID", u.id);
  push("Bio", u.biography);
  push("Website", u.external_url, u.external_url);
  for (const l of u.bio_links ?? []) if (l.url !== u.external_url) push("Bio link", l.title ? `${l.title} — ${l.url}` : l.url, l.url);
  push("Followers", u.edge_followed_by?.count?.toLocaleString());
  push("Following", u.edge_follow?.count?.toLocaleString());
  push("Posts", u.edge_owner_to_timeline_media?.count?.toLocaleString());
  push("Private account", u.is_private ? "Yes" : "No");
  push("Verified", u.is_verified ? "Yes" : "No");
  push("Business / creator", u.is_business_account || u.is_professional_account ? "Yes" : "No");
  push("Category", u.business_category_name ?? u.category_name);
  push("Public business email", u.business_email, u.business_email ? `mailto:${u.business_email}` : undefined);
  push("Public business phone", u.business_phone_number);
  push("Profile picture (HD)", u.profile_pic_url_hd ? "Open full-size picture" : undefined, u.profile_pic_url_hd);

  const sections: Section[] = [{
    id: "ig-info", title: "Instagram profile (info / propic)", source: "Instagram public profile", status: "ok", rows,
  }];

  if (!u.is_private && (u.edge_followed_by?.count ?? 0) < 50 && (u.edge_owner_to_timeline_media?.count ?? 0) < 3) {
    highlights.push({ tone: "warn", text: "Very few followers and posts — typical of new or fake profiles." });
  }

  const posts = (u.edge_owner_to_timeline_media?.edges ?? []).map((e) => e.node);
  if (u.is_private) {
    sections.push(empty("ig-posts", "Recent posts analysis", "Instagram public profile", "This account is private, so posts, hashtags, locations and tagged users cannot be seen without following it."));
    return sections;
  }
  if (!posts.length) {
    sections.push(empty("ig-posts", "Recent posts analysis", "Instagram public profile", "No public posts were returned."));
    return sections;
  }
  const hashtags = new Map<string, number>();
  const mentions = new Map<string, number>();
  const tagged = new Map<string, number>();
  const places = new Map<string, number>();
  let likes = 0, comments = 0, videos = 0;
  const list: ListItem[] = [];
  for (const p of posts) {
    const cap = p.edge_media_to_caption?.edges?.[0]?.node?.text ?? "";
    for (const h of cap.match(/#[\p{L}\p{N}_]+/gu) ?? []) hashtags.set(h.toLowerCase(), (hashtags.get(h.toLowerCase()) ?? 0) + 1);
    for (const m of cap.match(/@[A-Za-z0-9._]+/g) ?? []) mentions.set(m.toLowerCase(), (mentions.get(m.toLowerCase()) ?? 0) + 1);
    for (const t of p.edge_media_to_tagged_user?.edges ?? []) tagged.set(t.node.user.username, (tagged.get(t.node.user.username) ?? 0) + 1);
    if (p.location?.name) places.set(p.location.name, (places.get(p.location.name) ?? 0) + 1);
    const l = p.edge_liked_by?.count ?? p.edge_media_preview_like?.count ?? 0;
    const c = p.edge_media_to_comment?.count ?? 0;
    likes += l; comments += c; if (p.is_video) videos++;
    list.push({
      title: cap ? (cap.length > 110 ? cap.slice(0, 110) + "…" : cap) : "(no caption)",
      subtitle: [
        p.taken_at_timestamp ? new Date(p.taken_at_timestamp * 1000).toISOString().slice(0, 10) : null,
        `${l.toLocaleString()} likes`, `${c.toLocaleString()} comments`, p.location?.name ? `📍 ${p.location.name}` : null,
      ].filter(Boolean).join(" · "),
      badge: p.is_video ? "Video" : "Photo",
      tone: "muted",
      href: p.shortcode ? `https://www.instagram.com/p/${p.shortcode}/` : undefined,
    });
  }
  const top = (m: Map<string, number>, n = 15) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => (v > 1 ? `${k} (${v})` : k)).join(", ");
  const prow: Row[] = [
    { label: "Posts analysed", value: `${posts.length} most recent` },
    { label: "Photos / videos", value: `${posts.length - videos} / ${videos}` },
    { label: "Avg. likes per post", value: Math.round(likes / posts.length).toLocaleString() },
    { label: "Avg. comments per post", value: Math.round(comments / posts.length).toLocaleString() },
  ];
  if (places.size) prow.push({ label: "Locations tagged (addrs)", value: top(places) });
  if (hashtags.size) prow.push({ label: "Hashtags used", value: top(hashtags) });
  if (mentions.size) prow.push({ label: "Accounts mentioned", value: top(mentions) });
  if (tagged.size) prow.push({ label: "Users tagged in photos (wtagged)", value: top(tagged) });
  sections.push({ id: "ig-posts", title: "Recent posts analysis", source: "Instagram public profile", status: "ok", rows: prow, list });
  return sections;
}

/** Fallback: the public profile page's link-preview tags (counts + bio). */
async function fromHtml(username: string): Promise<Section | null> {
  try {
    const res = await fetchWithTimeout(`https://www.instagram.com/${encodeURIComponent(username)}/`, {
      headers: { "User-Agent": "facebookexternalhit/1.1" },
    }, 10000);
    if (res.status !== 200) { await res.body?.cancel(); return null; }
    const html = await res.text();
    const meta = (attr: string) =>
      html.match(new RegExp(`<meta[^>]*property="${attr}"[^>]*content="([^"]*)"`))?.[1] ??
      html.match(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*(?:property|name)="${attr}"`))?.[1];
    const title = meta("og:title");
    // A real profile page's title contains "(@username)"; anything else is the login wall.
    if (!title || !decode(title).toLowerCase().includes(`(@${username.toLowerCase()})`)) return null;
    const desc = decode(meta("og:description") ?? "");
    const longDesc = decode(meta("description") ?? "");
    const counts = desc.match(/^([\d.,KMB]+) Followers, ([\d.,KMB]+) Following, ([\d.,KMB]+) Posts/i);
    const bio = longDesc.match(/on Instagram: "([\s\S]*)"$/)?.[1];
    const name = decode(title).replace(/\s*\(@[^)]+\).*$/, "").trim();
    const pic = meta("og:image");
    const rows: Row[] = [
      { label: "Username", value: `@${username}`, href: `https://www.instagram.com/${username}/` },
    ];
    if (name) rows.push({ label: "Full name", value: name });
    if (bio) rows.push({ label: "Bio", value: bio });
    if (counts) {
      rows.push({ label: "Followers", value: counts[1] }, { label: "Following", value: counts[2] }, { label: "Posts", value: counts[3] });
    }
    if (pic) rows.push({ label: "Profile picture", value: "Open picture", href: decode(pic) });
    return {
      id: "ig-info", title: "Instagram profile (info / propic)", source: "Instagram public profile page", status: "ok", rows,
      note: "Instagram limited this lookup to the public summary. Post, hashtag and location analysis was not available.",
    };
  } catch {
    return null;
  }
}

export async function instagramLookup(username: string, highlights: Highlight[]): Promise<Section[]> {
  const r = await getJson<{ data?: { user?: IgUser | null } }>(
    `https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
    { headers: { "X-IG-App-ID": IG_APP_ID, Accept: "application/json" } },
    10000,
  );
  if (r?.status === 200 && r.data?.data?.user) return fromApi(r.data.data.user, highlights);
  if (r?.status === 404 || (r?.status === 200 && r.data?.data && !r.data.data.user)) {
    return [empty("ig-info", "Instagram profile (info / propic)", "Instagram public profile", `No Instagram account named @${username} was found.`)];
  }
  const html = await fromHtml(username);
  if (html) return [html];
  return [unavailable("ig-info", "Instagram profile (info / propic)", "Instagram public profile", "Instagram did not return this profile. Either the account does not exist, or Instagram is blocking automated lookups right now — open the profile link below to check manually.")];
}
