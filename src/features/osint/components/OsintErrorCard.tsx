/* =============================================================================
 * OSINT — ERROR CARD
 * -----------------------------------------------------------------------------
 * Friendlier error UI with a Retry button. Wrapped in forwardRef so parent
 * animation libraries (or React.Children.only contexts) can attach a ref
 * without React warnings.
 * =========================================================================== */

import { forwardRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface OsintErrorCardProps {
  message: string;
  /** Optional — when present, shows a Retry button. */
  onRetry?: () => void;
}

const OsintErrorCard = forwardRef<HTMLDivElement, OsintErrorCardProps>(
  ({ message, onRetry }, ref) => (
    <Card
      ref={ref}
      role="alert"
      className="p-5 border-destructive/40 bg-destructive/5 animate-fade-in"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-destructive">Scan failed</p>
          <p className="text-xs text-destructive/80 mt-1 break-words">{message}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Could not complete this scan. Check your input and try again — no
            partial results are stored.
          </p>
          {onRetry && (
            <Button size="sm" variant="outline" onClick={onRetry} className="mt-3">
              <RefreshCw className="h-4 w-4 mr-1.5" />
              Retry
            </Button>
          )}
        </div>
      </div>
    </Card>
  ),
);
OsintErrorCard.displayName = "OsintErrorCard";

export default OsintErrorCard;
