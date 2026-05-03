/* =============================================================================
 * OSINT — NEXT-STEPS PANEL
 * -----------------------------------------------------------------------------
 * Shows the actionable steps produced by `generateNextSteps`.
 * =========================================================================== */

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { NextStep } from "../_shared/nextSteps";

const TONE: Record<NextStep["urgency"], string> = {
  info: "border-l-[hsl(var(--risk-low))]",
  recommended: "border-l-[hsl(var(--risk-medium))]",
  urgent: "border-l-[hsl(var(--risk-high))]",
};

const BADGE: Record<NextStep["urgency"], string> = {
  info: "bg-[hsl(var(--risk-low)/0.12)] text-[hsl(var(--risk-low))] border-[hsl(var(--risk-low)/0.3)]",
  recommended:
    "bg-[hsl(var(--risk-medium)/0.12)] text-[hsl(var(--risk-medium))] border-[hsl(var(--risk-medium)/0.3)]",
  urgent:
    "bg-[hsl(var(--risk-high)/0.12)] text-[hsl(var(--risk-high))] border-[hsl(var(--risk-high)/0.3)]",
};

const OsintNextStepsPanel = ({ steps }: { steps: NextStep[] }) => {
  if (steps.length === 0) return null;
  return (
    <Card className="p-5 sm:p-6 surface-card animate-fade-in">
      <div className="flex items-center gap-2 mb-3">
        <ArrowRight className="h-4 w-4 text-primary" />
        <h3 className="text-base font-semibold">What to do next</h3>
        <Badge variant="secondary" className="ml-auto">{steps.length}</Badge>
      </div>
      <ul className="space-y-2">
        {steps.map((s) => (
          <li
            key={s.id}
            className={`rounded-lg border border-border bg-card/50 border-l-4 ${TONE[s.urgency]} p-3`}
          >
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <p className="text-sm font-medium">{s.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>
                {s.link && (
                  <Button asChild variant="link" size="sm" className="px-0 h-auto mt-1">
                    <a href={s.link.href} target="_blank" rel="noopener noreferrer">
                      {s.link.label} <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </Button>
                )}
              </div>
              <Badge variant="outline" className={`capitalize text-[10px] ${BADGE[s.urgency]}`}>
                {s.urgency}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default OsintNextStepsPanel;
