/* =============================================================================
 * OSINT — LOADING STATE
 * -----------------------------------------------------------------------------
 * Step-based status message (rotates through a few human-readable phases) and
 * a skeleton card matching the eventual report layout so the UI doesn't shift.
 *
 * Pure UI — does NOT actually drive the scan. It's just feedback during the
 * single backend round-trip.
 * =========================================================================== */

import { forwardRef, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import type { OsintInputType } from "../_shared/types";

interface OsintLoadingStateProps {
  /** Detected input type — picks a relevant message set. */
  inputType?: OsintInputType;
}

/** Step messages shown in sequence. Falls back to a generic set. */
const STEPS: Record<string, string[]> = {
  username: [
    "Probing public platforms…",
    "Checking impersonation signals…",
    "Aggregating digital footprint…",
  ],
  email: [
    "Hashing the address locally…",
    "Querying breach datasets…",
    "Scoring exposure…",
  ],
  url: [
    "Resolving the URL…",
    "Checking threat intelligence…",
    "Inspecting reputation…",
  ],
  phone: ["Validating the number…", "Checking carrier reputation…", "Scoring risk…"],
  image: [
    "Hashing the image locally…",
    "Searching for re-uses…",
    "Reading metadata…",
  ],
  default: [
    "Detecting input type…",
    "Running parallel checks…",
    "Compiling report…",
  ],
};

const OsintLoadingState = forwardRef<HTMLDivElement, OsintLoadingStateProps>(
  ({ inputType }, ref) => {
  const messages = STEPS[inputType ?? "default"] ?? STEPS.default;
  const [idx, setIdx] = useState(0);

  // Rotate through the messages roughly every 1.4s.
  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % messages.length);
    }, 1400);
    return () => window.clearInterval(id);
  }, [messages.length]);

  return (
    <div ref={ref} className="space-y-4 animate-fade-in" aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="transition-opacity duration-300">{messages[idx]}</span>
      </div>

      {/* Skeleton mirrors the eventual report layout (meter + findings card). */}
      <Card className="p-5 sm:p-6 surface-elevated space-y-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </Card>

      <Card className="p-5 sm:p-6 surface-card space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </Card>
    </div>
  );
  },
);
OsintLoadingState.displayName = "OsintLoadingState";

export default OsintLoadingState;
