/* =============================================================================
 * SECURITY TOOLS HUB
 * One search box for IP / website / link / email / file hash / phone /
 * Instagram username → WHOIS, DNS, Shodan, certificates, known-files,
 * holehe-style account checks, Osintgram-style public profile, plus links
 * to VirusTotal, urlscan, AbuseIPDB and more.
 * =========================================================================== */

import { useState, type FormEvent } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import OsintErrorCard from "@/features/osint/components/OsintErrorCard";
import { Radar, Loader2, Search, ExternalLink, AlertTriangle, CheckCircle2, Info, CircleSlash } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  lookup, TYPE_LABEL, type LookupResult, type QueryTypeOption, type Section, type Tone,
} from "./client";

const TYPE_OPTIONS: { value: QueryTypeOption; label: string }[] = [
  { value: "auto", label: "Detect automatically" },
  { value: "ip", label: TYPE_LABEL.ip },
  { value: "domain", label: TYPE_LABEL.domain },
  { value: "url", label: TYPE_LABEL.url },
  { value: "email", label: TYPE_LABEL.email },
  { value: "hash", label: TYPE_LABEL.hash },
  { value: "phone", label: TYPE_LABEL.phone },
  { value: "instagram", label: TYPE_LABEL.instagram },
];

const EXAMPLES: { label: string; query: string }[] = [
  { label: "IP", query: "8.8.8.8" },
  { label: "Website", query: "example.com" },
  { label: "Email", query: "test@gmail.com" },
  { label: "Hash", query: "8ed4b4ed952526d89899e723f3488de4" },
  { label: "Phone", query: "+91 98765 43210" },
  { label: "Instagram", query: "@natgeo" },
];

const toneText: Record<Tone, string> = {
  danger: "text-risk-high",
  warn: "text-risk-medium",
  ok: "text-risk-low",
  muted: "text-muted-foreground",
};
const toneBadge: Record<Tone, string> = {
  danger: "bg-risk-high/15 text-risk-high border-risk-high/30",
  warn: "bg-risk-medium/15 text-risk-medium border-risk-medium/30",
  ok: "bg-risk-low/15 text-risk-low border-risk-low/30",
  muted: "bg-muted text-muted-foreground border-border",
};
const toneIcon = (t: Tone) =>
  t === "danger" || t === "warn" ? AlertTriangle : t === "ok" ? CheckCircle2 : Info;

const statusBadge: Record<Section["status"], { label: string; cls: string }> = {
  ok: { label: "Data found", cls: toneBadge.ok },
  empty: { label: "No data found", cls: toneBadge.muted },
  unavailable: { label: "Unavailable", cls: toneBadge.warn },
};

const SectionCard = ({ s }: { s: Section }) => (
  <Card className="flex flex-col">
    <CardHeader className="pb-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle className="text-base leading-snug">{s.title}</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">Source: {s.source}</p>
        </div>
        <span className={cn("shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", statusBadge[s.status].cls)}>
          {statusBadge[s.status].label}
        </span>
      </div>
    </CardHeader>
    <CardContent className="space-y-4 flex-1">
      {s.note && (
        <p className="text-xs text-muted-foreground flex gap-2">
          {s.status === "ok" ? <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" /> : <CircleSlash className="h-3.5 w-3.5 mt-0.5 shrink-0" />}
          <span>{s.note}</span>
        </p>
      )}
      {!!s.rows?.length && (
        <dl className="divide-y divide-border rounded-md border">
          {s.rows.map((r, i) => (
            <div key={`${r.label}-${i}`} className="grid grid-cols-[minmax(0,9rem)_1fr] gap-3 px-3 py-2 text-sm">
              <dt className="text-muted-foreground text-xs pt-0.5">{r.label}</dt>
              <dd className="min-w-0 break-words font-mono text-xs leading-relaxed">
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                    {r.value}
                  </a>
                ) : r.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {!!s.list?.length && (
        <ul className="space-y-2">
          {s.list.map((it, i) => {
            const tone = it.tone ?? "muted";
            const body = (
              <div className="flex items-start justify-between gap-3 rounded-md border px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium break-words">{it.title}</p>
                  {it.subtitle && <p className="text-xs text-muted-foreground mt-0.5 break-words">{it.subtitle}</p>}
                </div>
                {it.badge && (
                  <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium", toneBadge[tone])}>
                    {it.badge}
                  </span>
                )}
              </div>
            );
            return (
              <li key={`${it.title}-${i}`}>
                {it.href ? (
                  <a href={it.href} target="_blank" rel="noopener noreferrer" className="block hover:bg-muted/50 rounded-md transition-colors">
                    {body}
                  </a>
                ) : body}
              </li>
            );
          })}
        </ul>
      )}
    </CardContent>
  </Card>
);

const SecurityToolsHub = () => {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<QueryTypeOption>("auto");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);

  const run = async (q: string, t: QueryTypeOption) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await lookup(q.trim(), t));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The lookup failed.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(query, type);
  };

  const tryExample = (q: string) => {
    setQuery(q);
    setType("auto");
    run(q, "auto");
  };

  return (
    <ToolPageLayout
      title="Security Tools Hub"
      description="Look up an IP address, website, link, email, file hash, phone number or Instagram username. We run free public checks — WHOIS, DNS, Shodan, certificates, known files, account checks — and link you to VirusTotal, urlscan and AbuseIPDB."
      icon={<Radar className="h-6 w-6" />}
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6 space-y-3">
            <form onSubmit={onSubmit} className="flex flex-col md:flex-row gap-3" noValidate>
              <Input
                className="flex-1"
                placeholder="8.8.8.8, example.com, name@mail.com, a file hash, +91 98765 43210 or @username"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="What to look up"
                maxLength={500}
                autoComplete="off"
                disabled={loading}
              />
              <Select value={type} onValueChange={(v) => setType(v as QueryTypeOption)} disabled={loading}>
                <SelectTrigger className="md:w-56" aria-label="Type of lookup">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="submit" disabled={loading || !query.trim()}>
                {loading ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Search className="h-4 w-4 mr-1.5" />}
                {loading ? "Looking up…" : "Look up"}
              </Button>
            </form>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">Try:</span>
              {EXAMPLES.map((ex) => (
                <Button key={ex.label} type="button" variant="outline" size="sm" className="h-7 text-xs" disabled={loading} onClick={() => tryExample(ex.query)}>
                  {ex.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {loading && (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="pt-6 space-y-3">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {error && !loading && <OsintErrorCard message={error} onRetry={() => run(query, type)} />}

        {result && !loading && (
          <div className="space-y-6 animate-fade-in">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="secondary">{TYPE_LABEL[result.type]}</Badge>
                  <span className="font-mono text-sm break-all">{result.normalized}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(result.generatedAt).toLocaleString()}
                  </span>
                </div>
                {result.highlights.length > 0 ? (
                  <ul className="space-y-2">
                    {result.highlights.map((h, i) => {
                      const Icon = toneIcon(h.tone);
                      return (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <Icon className={cn("h-4 w-4 mt-0.5 shrink-0", toneText[h.tone])} />
                          <span>{h.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Info className="h-4 w-4" /> No warning signs in the checks below. Review the details and the outside tools before deciding.
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              {result.sections.map((s) => <SectionCard key={s.id} s={s} />)}
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Investigate further</CardTitle>
                <p className="text-xs text-muted-foreground">Opens the same search on trusted outside tools in a new tab.</p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {result.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 rounded-md border px-3 py-2.5 hover:bg-muted/50 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium group-hover:text-primary">{l.label}</p>
                        <p className="text-xs text-muted-foreground">{l.description}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default SecurityToolsHub;
