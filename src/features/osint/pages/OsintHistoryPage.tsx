/* =============================================================================
 * OSINT — HISTORY LIST PAGE
 * -----------------------------------------------------------------------------
 * Lists past saved scans newest-first. Now includes:
 *   • A dedicated "Pinned" section pulled from pinnedStore
 *   • A search bar (matches the input value)
 *   • Filters: input type, date window
 * Each row links to the detail view at /dashboard/osint/history/:id.
 * =========================================================================== */

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  History, Trash2, ChevronRight, ScanSearch, Star, Search, FilterX,
} from "lucide-react";
import { useOsintHistory } from "../hooks/useOsintHistory";
import { usePinnedReports } from "../hooks/usePinnedReports";
import type { RiskLevel, OsintInputType } from "../_shared/types";
import type { OsintHistoryEntry } from "../_shared/historyStore";

const LEVEL_CLASSES: Record<RiskLevel, string> = {
  low: "text-[hsl(var(--risk-low))] border-[hsl(var(--risk-low)/0.3)] bg-[hsl(var(--risk-low)/0.08)]",
  medium: "text-[hsl(var(--risk-medium))] border-[hsl(var(--risk-medium)/0.3)] bg-[hsl(var(--risk-medium)/0.08)]",
  high: "text-[hsl(var(--risk-high))] border-[hsl(var(--risk-high)/0.3)] bg-[hsl(var(--risk-high)/0.08)]",
};

type DateFilter = "all" | "today" | "7d" | "30d";
type TypeFilter = OsintInputType | "all";

/** Single row — extracted so pinned + main lists share one renderer. */
const HistoryRow = ({
  entry,
  pinned,
  onTogglePin,
  onRemove,
}: {
  entry: OsintHistoryEntry;
  pinned: boolean;
  onTogglePin: (id: string) => void;
  onRemove: (id: string) => void;
}) => (
  <li className="surface-card p-4 flex items-center gap-3 hover:border-primary/40 transition-colors group">
    <Link
      to={`/dashboard/osint/history/${entry.id}`}
      className="flex-1 min-w-0 flex items-center gap-3"
    >
      <div
        className={`shrink-0 rounded-md border px-2 py-1 text-xs font-medium capitalize ${LEVEL_CLASSES[entry.report.level]}`}
      >
        {entry.report.level} · {entry.report.score}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium truncate">{entry.report.input}</p>
          <Badge variant="outline" className="capitalize text-xs">
            {entry.report.inputType}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          {new Date(entry.savedAt).toLocaleString()} · {entry.report.findings.length}{" "}
          finding{entry.report.findings.length === 1 ? "" : "s"}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
    </Link>
    <Button
      variant="ghost"
      size="icon"
      onClick={() => onTogglePin(entry.id)}
      aria-label={pinned ? `Unpin scan of ${entry.report.input}` : `Pin scan of ${entry.report.input}`}
      aria-pressed={pinned}
      className={pinned ? "text-[hsl(var(--risk-medium))]" : "text-muted-foreground hover:text-foreground"}
    >
      <Star className={`h-4 w-4 ${pinned ? "fill-current" : ""}`} />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      onClick={() => onRemove(entry.id)}
      aria-label={`Delete scan of ${entry.report.input}`}
      className="text-muted-foreground hover:text-destructive shrink-0"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  </li>
);

const OsintHistoryPage = () => {
  const { entries, remove, clear } = useOsintHistory();
  const { pinnedIds, toggle, isPinned } = usePinnedReports();

  // Filter UI state.
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");

  /** Apply search + filters to the full entry list. */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    const window =
      dateFilter === "today" ? 24 * 60 * 60 * 1000
      : dateFilter === "7d" ? 7 * 24 * 60 * 60 * 1000
      : dateFilter === "30d" ? 30 * 24 * 60 * 60 * 1000
      : null;

    return entries.filter((e) => {
      if (q && !e.report.input.toLowerCase().includes(q)) return false;
      if (typeFilter !== "all" && e.report.inputType !== typeFilter) return false;
      if (window !== null && now - new Date(e.savedAt).getTime() > window) return false;
      return true;
    });
  }, [entries, search, typeFilter, dateFilter]);

  const pinnedEntries = useMemo(
    () => filtered.filter((e) => pinnedIds.includes(e.id)),
    [filtered, pinnedIds],
  );
  const unpinnedEntries = useMemo(
    () => filtered.filter((e) => !pinnedIds.includes(e.id)),
    [filtered, pinnedIds],
  );

  const filtersActive =
    search.trim() !== "" || typeFilter !== "all" || dateFilter !== "all";
  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setDateFilter("all");
  };

  return (
    <ToolPageLayout
      titleKey="tool.osintHistory.title"
      descKey="tool.osintHistory.desc"
      title="Scan History"
      description="Revisit past OSINT reports. Stored locally on this device — clear any time."
      icon={<History className="h-6 w-6" />}
    >
      <div className="space-y-4">
        {/* ============ Toolbar ============ */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-sm text-muted-foreground">
            {entries.length === 0
              ? "No scans yet."
              : `${filtered.length} of ${entries.length} scan${entries.length === 1 ? "" : "s"}`}
          </p>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/osint">
                <ScanSearch className="h-4 w-4 mr-1.5" />
                New scan
              </Link>
            </Button>
            {entries.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4 mr-1.5" />
                    Clear all
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear all scan history?</AlertDialogTitle>
                    <AlertDialogDescription>
                      All {entries.length} saved reports will be permanently deleted from this device. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={clear}>Clear all</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        {/* ============ Search + filter bar ============ */}
        {entries.length > 0 && (
          <div className="surface-card p-3 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by input value…"
                className="pl-8"
                aria-label="Search history"
              />
            </div>
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TypeFilter)}>
              <SelectTrigger className="w-[150px]" aria-label="Filter by type">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="username">Username</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="url">Website</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="image">Image</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
              <SelectTrigger className="w-[150px]" aria-label="Filter by date">
                <SelectValue placeholder="Date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any time</SelectItem>
                <SelectItem value="today">Last 24 hours</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            {filtersActive && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <FilterX className="h-4 w-4 mr-1.5" />
                Reset
              </Button>
            )}
          </div>
        )}

        {/* ============ Empty / pinned / list ============ */}
        {entries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card/50 p-10 text-center">
            <History className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">
              Your scans will appear here once you run them.
            </p>
            <Button asChild>
              <Link to="/dashboard/osint">Run your first scan</Link>
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            No scans match your filters.
          </div>
        ) : (
          <>
            {pinnedEntries.length > 0 && (
              <section className="space-y-2">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-[hsl(var(--risk-medium))] fill-current" />
                  <h2 className="text-sm font-semibold">Pinned</h2>
                  <Badge variant="outline" className="text-[10px]">
                    {pinnedEntries.length}
                  </Badge>
                </div>
                <ul className="space-y-2">
                  {pinnedEntries.map((e) => (
                    <HistoryRow
                      key={e.id}
                      entry={e}
                      pinned
                      onTogglePin={toggle}
                      onRemove={remove}
                    />
                  ))}
                </ul>
              </section>
            )}

            {unpinnedEntries.length > 0 && (
              <section className="space-y-2">
                {pinnedEntries.length > 0 && (
                  <h2 className="text-sm font-semibold text-muted-foreground">All scans</h2>
                )}
                <ul className="space-y-2">
                  {unpinnedEntries.map((e) => (
                    <HistoryRow
                      key={e.id}
                      entry={e}
                      pinned={isPinned(e.id)}
                      onTogglePin={toggle}
                      onRemove={remove}
                    />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default OsintHistoryPage;
