/* =============================================================================
 * COMMUNITY PAGE
 * -----------------------------------------------------------------------------
 * A safe, moderated help & discussion page. Posts are stored locally only
 * (no backend) so users can capture concerns without sharing personal data.
 *
 * Inputs are validated + sanitized via /lib/security to prevent XSS and
 * accidental personal-data leakage in displayed content.
 * =========================================================================== */

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { freeTextSchema, sanitizeText } from "@/lib/security";
import { ShieldCheck, AlertTriangle, ExternalLink, MessageSquare, BookOpen } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import Footer from "@/components/landing/footer/Footer";

const STORAGE_KEY = "traana_community_posts_v1";
const MAX_POSTS = 50;

interface CommunityPost {
  id: string;
  title: string;
  body: string;
  topic: string;
  createdAt: string; // ISO
}

// Moderated, fixed list of topics — keeps the page focused on safety help.
const TOPICS = [
  { id: "hacked", label: "I got hacked" },
  { id: "fake-profile", label: "Fake profile created" },
  { id: "data-leak", label: "My data leaked" },
  { id: "harassment", label: "Cyber harassment" },
  { id: "other", label: "Other" },
];

const RESOURCES = [
  { label: "National Cyber Crime Reporting Portal (India)", href: "https://cybercrime.gov.in/" },
  { label: "Cybercrime Helpline", href: "tel:1930", note: "1930" },
  { label: "Women Helpline", href: "tel:181", note: "181" },
  { label: "CERT-In Safety Guides", href: "https://www.cert-in.org.in/" },
];

const loadPosts = (): CommunityPost[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_POSTS) : [];
  } catch {
    return [];
  }
};

const savePosts = (posts: CommunityPost[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts.slice(0, MAX_POSTS)));
  } catch {
    /* storage may be full or disabled — silently ignore */
  }
};

const CommunityPage = () => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topic, setTopic] = useState(TOPICS[0].id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPosts(loadPosts());
  }, []);

  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [posts],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate both fields with shared schema
    const titleResult = freeTextSchema.max(120).safeParse(title);
    const bodyResult = freeTextSchema.max(1000).safeParse(body);

    if (!titleResult.success) {
      setError(titleResult.error.issues[0]?.message ?? "Title is invalid");
      return;
    }
    if (!bodyResult.success) {
      setError(bodyResult.error.issues[0]?.message ?? "Message is invalid");
      return;
    }

    const next: CommunityPost = {
      id: crypto.randomUUID(),
      // sanitize once on the way in — React still escapes on render as defense-in-depth
      title: sanitizeText(titleResult.data),
      body: sanitizeText(bodyResult.data),
      topic,
      createdAt: new Date().toISOString(),
    };

    const updated = [next, ...posts].slice(0, MAX_POSTS);
    setPosts(updated);
    savePosts(updated);
    setTitle("");
    setBody("");
    toast({ title: "Posted", description: "Your message is saved on this device." });
  };

  return (
    <>
      <div className="container mx-auto max-w-5xl px-4 py-12">
        <header className="mb-8 text-center">
          <Badge variant="secondary" className="mb-3 gap-1">
            <ShieldCheck className="h-3 w-3" /> Safe & moderated
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-3">Community & Help</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Share what happened, learn from others, and find trusted resources.
            Posts on this page are stored locally on your device only.
          </p>
        </header>

        {/* Moderation notice — visible, calm, non-alarming */}
        <Card className="mb-8 border-primary/30 bg-primary/5">
          <CardContent className="pt-6 flex gap-3 items-start">
            <AlertTriangle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="text-sm text-foreground">
              <strong>Please don't share personal data</strong> — no phone numbers,
              full names, addresses, OTPs, or screenshots that contain identifying
              information. Be respectful. This space is for support, not retaliation.
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 mb-10">
          {/* Topics card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="h-5 w-5 text-primary" /> Discussion topics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {TOPICS.map((t) => (
                  <li key={t.id} className="flex items-center justify-between rounded-md px-3 py-2 hover:bg-accent/50 transition-colors">
                    <span className="text-foreground">{t.label}</span>
                    <Badge variant="outline">{posts.filter((p) => p.topic === t.id).length}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Resources card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="h-5 w-5 text-primary" /> Trusted resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {RESOURCES.map((r) => (
                  <li key={r.href}>
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-md px-3 py-2 hover:bg-accent/50 transition-colors text-foreground"
                    >
                      <span className="flex items-center gap-2">
                        {r.label}
                        {r.note && <Badge variant="secondary">{r.note}</Badge>}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Post form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Ask the community</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="topic">Topic</Label>
                  <select
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={120}
                    placeholder="Short summary"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Message</Label>
                <Textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Describe what happened — keep it general, no personal data."
                />
                <p className="text-xs text-muted-foreground">{body.length}/1000</p>
              </div>
              {error && (
                <p className="text-sm text-destructive" role="alert">{error}</p>
              )}
              <Button type="submit">Post (saved on this device)</Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent posts */}
        <h2 className="text-xl font-semibold text-foreground mb-4">Recent posts</h2>
        {sortedPosts.length === 0 ? (
          <p className="text-muted-foreground text-sm">No posts yet — be the first to share.</p>
        ) : (
          <ul className="space-y-3">
            {sortedPosts.map((p) => {
              const topicLabel = TOPICS.find((t) => t.id === p.topic)?.label ?? p.topic;
              return (
                <li key={p.id}>
                  <Card>
                    <CardContent className="pt-5">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">{topicLabel}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(p.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {/* React escapes children automatically — safe rendering */}
                      <h3 className="font-semibold text-foreground mb-1">{p.title}</h3>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{p.body}</p>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <Footer />
    </>
  );
};

export default CommunityPage;
