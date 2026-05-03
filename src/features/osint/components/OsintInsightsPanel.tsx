/* =============================================================================
 * OSINT — INSIGHTS PANEL
 * -----------------------------------------------------------------------------
 * Renders the bullet list produced by `generateInsights`. Severity drives the
 * left-border color and the badge.
 * =========================================================================== */

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb } from "lucide-react";
import type { OsintInsight } from "../_shared/insights";

const TONE: Record<OsintInsight["severity"], string> = {
  low: "border-l-[hsl(var(--risk-low))]",
  medium: "border-l-[hsl(var(--risk-medium))]",
  high: "border-l-[hsl(var(--risk-high))]",
};

const BADGE: Record<OsintInsight["severity"], string> = {
  low: "bg-[hsl(var(--risk-low)/0.12)] text-[hsl(var(--risk-low))] border-[hsl(var(--risk-low)/0.3)]",
  medium:
    "bg-[hsl(var(--risk-medium)/0.12)] text-[hsl(var(--risk-medium))] border-[hsl(var(--risk-medium)/0.3)]",
  high: "bg-[hsl(var(--risk-high)/0.12)] text-[hsl(var(--risk-high))] border-[hsl(var(--risk-high)/0.3)]",
};

interface OsintInsightsPanelProps {
  insights: OsintInsight[];
}

const OsintInsightsPanel = ({ insights }: OsintInsightsPanelProps) => {
  if (insights.length === 0) return null;
  return (
    <Card className="p-5 sm:p-6 surface-card animate-fade-in">
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="h-4 w-4 text-primary" />
        <h3 className="text-base font-semibold">Smart insights</h3>
        <Badge variant="secondary" className="ml-auto">{insights.length}</Badge>
      </div>
      <ul className="space-y-2">
        {insights.map((i) => (
          <li
            key={i.id}
            className={`rounded-lg border border-border bg-card/50 border-l-4 ${TONE[i.severity]} p-3`}
          >
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <p className="text-sm font-medium">{i.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{i.description}</p>
              </div>
              <Badge variant="outline" className={`capitalize text-[10px] ${BADGE[i.severity]}`}>
                {i.severity}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default OsintInsightsPanel;
