/* =============================================================================
 * OSINT — REPORT TIMELINE
 * -----------------------------------------------------------------------------
 * Combines breach dates (when present in finding details) and evidence
 * timestamps into a single chronological strip. Frontend-only — only uses
 * data that already exists in the report.
 * =========================================================================== */

import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";
import type { OsintReport } from "../_shared/types";

interface TimelineItem {
  at: string;       // ISO
  label: string;
  kind: "scan" | "evidence" | "breach";
}

/** Try to pull an ISO date out of a finding detail string ("...on 2021-04-12"). */
const extractIsoDate = (s: string): string | null => {
  const m = s.match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
};

interface OsintTimelineProps {
  report: OsintReport;
}

const OsintTimeline = ({ report }: OsintTimelineProps) => {
  const items: TimelineItem[] = [];

  items.push({ at: report.generatedAt, label: "Scan generated", kind: "scan" });

  report.evidence.forEach((e) =>
    items.push({ at: e.timestamp, label: `Evidence: ${e.label}`, kind: "evidence" }),
  );

  // Heuristic: pull dates out of breach finding details (e.g. "Adobe — 2013-10-04").
  report.findings
    .filter((f) => f.category === "breach")
    .forEach((f) => {
      const iso = extractIsoDate(`${f.title} ${f.detail ?? ""}`);
      if (iso) items.push({ at: iso, label: f.title, kind: "breach" });
    });

  if (items.length <= 1) return null; // nothing meaningful to show

  // Newest first so the most recent context is at the top.
  items.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  const dotColor: Record<TimelineItem["kind"], string> = {
    scan: "bg-primary",
    evidence: "bg-accent",
    breach: "bg-[hsl(var(--risk-high))]",
  };

  return (
    <Card className="p-5 sm:p-6 surface-card animate-fade-in">
      <div className="mb-3 flex items-center gap-2">
        <Clock className="h-4 w-4 text-primary" />
        <h3 className="text-base font-semibold">Timeline</h3>
      </div>
      <ol className="relative ml-2 border-l border-border">
        {items.map((it, i) => (
          <li key={`${it.at}-${i}`} className="mb-4 ml-4 last:mb-0">
            <span
              className={`absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full ${dotColor[it.kind]}`}
              aria-hidden
            />
            <p className="text-sm font-medium">{it.label}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(it.at).toLocaleString()}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
};

export default OsintTimeline;
