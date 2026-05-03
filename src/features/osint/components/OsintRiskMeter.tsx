/* =============================================================================
 * OSINT — ANIMATED RISK METER
 * -----------------------------------------------------------------------------
 * Animates a 0→score sweep on mount and renders a green→yellow→red gradient
 * track. Pure presentational component.
 * =========================================================================== */

import { useEffect, useState } from "react";
import type { RiskLevel } from "../_shared/types";

interface OsintRiskMeterProps {
  score: number;       // 0–100
  level: RiskLevel;
}

const LEVEL_TONE: Record<RiskLevel, string> = {
  low: "text-[hsl(var(--risk-low))]",
  medium: "text-[hsl(var(--risk-medium))]",
  high: "text-[hsl(var(--risk-high))]",
};

const OsintRiskMeter = ({ score, level }: OsintRiskMeterProps) => {
  // Drive width from 0 to `score` once mounted so the bar visibly sweeps in.
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setWidth(score), 60);
    return () => window.clearTimeout(t);
  }, [score]);

  return (
    <div>
      {/* Gradient track sits behind a neutral mask; the mask shrinks as the
          score grows, revealing more of the gradient. This keeps the green→
          yellow→red color stable instead of stretching with the bar. */}
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, hsl(var(--risk-low)) 0%, hsl(var(--risk-medium)) 55%, hsl(var(--risk-high)) 100%)",
          }}
          aria-hidden
        />
        <div
          className="absolute inset-y-0 right-0 bg-muted transition-[width] duration-1000 ease-out"
          style={{ width: `${100 - width}%` }}
          aria-hidden
        />
        <div
          className="absolute top-0 h-full w-[2px] bg-foreground/70 transition-[left] duration-1000 ease-out"
          style={{ left: `calc(${width}% - 1px)` }}
          aria-hidden
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
        <span>Safe</span>
        <span className={LEVEL_TONE[level]}>{level} · {score}/100</span>
        <span>Critical</span>
      </div>
    </div>
  );
};

export default OsintRiskMeter;
