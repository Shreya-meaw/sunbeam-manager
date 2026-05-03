/* =============================================================================
 * RecentScansPanel — Dashboard widget
 * -----------------------------------------------------------------------------
 * Shows the user's pinned + most recent OSINT scans on the dashboard so they
 * can jump back into a result without hunting through the history page.
 * Renders nothing when there are no scans yet (keeps the dashboard clean).
 * =========================================================================== */

import { Link } from "react-router-dom";
import { Star, ScanSearch, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useOsintHistory } from "@/features/osint/hooks/useOsintHistory";
import { usePinnedReports } from "@/features/osint/hooks/usePinnedReports";

const LEVEL_STYLE = {
  low: "text-[hsl(var(--risk-low))] bg-[hsl(var(--risk-low)/0.1)] border-[hsl(var(--risk-low)/0.3)]",
  medium: "text-[hsl(var(--risk-medium))] bg-[hsl(var(--risk-medium)/0.1)] border-[hsl(var(--risk-medium)/0.3)]",
  high: "text-[hsl(var(--risk-high))] bg-[hsl(var(--risk-high)/0.1)] border-[hsl(var(--risk-high)/0.3)]",
} as const;

const RecentScansPanel = () => {
  const { entries } = useOsintHistory();
  const { pinnedIds } = usePinnedReports();

  if (entries.length === 0) return null;

  // Pinned first, then most recent — capped at 5 to keep it tidy.
  const pinned = entries.filter((e) => pinnedIds.includes(e.id));
  const others = entries.filter((e) => !pinnedIds.includes(e.id));
  const items = [...pinned, ...others].slice(0, 5);

  return (
    <section className="surface-card p-5 sm:p-6">
      <header className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold">Recent scans</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pinned and recent OSINT results — saved on this device only.
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/osint/history">
            View all
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Link>
        </Button>
      </header>

      <ul className="space-y-2">
        {items.map((entry) => {
          const isPinned = pinnedIds.includes(entry.id);
          return (
            <li key={entry.id}>
              <Link
                to={`/dashboard/osint/history/${entry.id}`}
                className="group flex items-center gap-3 rounded-lg border border-border bg-card/50 p-3 transition-all hover:border-primary/30 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-foreground">
                  {isPinned ? (
                    <Star className="h-4 w-4 text-[hsl(var(--risk-medium))] fill-current" />
                  ) : (
                    <ScanSearch className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium truncate">{entry.report.input}</p>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {entry.report.inputType}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {new Date(entry.savedAt).toLocaleString()}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={`shrink-0 capitalize ${LEVEL_STYLE[entry.report.level]}`}
                >
                  {entry.report.level}
                </Badge>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default RecentScansPanel;
