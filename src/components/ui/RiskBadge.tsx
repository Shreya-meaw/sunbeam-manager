import { cn } from "@/lib/utils";

type RiskLevel = "low" | "medium" | "high";

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
}

const config: Record<RiskLevel, { label: string; classes: string }> = {
  low: { label: "Low Risk", classes: "bg-risk-low/15 text-risk-low border-risk-low/30" },
  medium: { label: "Medium Risk", classes: "bg-risk-medium/15 text-risk-medium border-risk-medium/30" },
  high: { label: "High Risk", classes: "bg-risk-high/15 text-risk-high border-risk-high/30" },
};

export const RiskBadge = ({ level, className }: RiskBadgeProps) => {
  const { label, classes } = config[level];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium", classes, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", {
        "bg-risk-low": level === "low",
        "bg-risk-medium": level === "medium",
        "bg-risk-high": level === "high",
      })} />
      {label}
    </span>
  );
};
