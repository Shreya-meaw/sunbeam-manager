/* =============================================================================
 * OSINT — MODE TOGGLE UI
 * -----------------------------------------------------------------------------
 * Pill switch the user sees in the OSINT page header and the Debug Panel.
 * Backend option is disabled (with explanation) when VITE_OSINT_API_URL is
 * not set, so users can't accidentally pick a mode that will always fail.
 * =========================================================================== */

import { Cloud, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useOsintMode } from "../hooks/useOsintMode";
import { cn } from "@/lib/utils";

interface OsintModeToggleProps {
  className?: string;
}

const OsintModeToggle = ({ className }: OsintModeToggleProps) => {
  const { mode, setMode, backendConfigured } = useOsintMode();

  return (
    <TooltipProvider delayDuration={200}>
      <div
        role="group"
        aria-label="OSINT scan mode"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 p-1",
          className,
        )}
      >
        {/* Mock — always available */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => setMode("mock")}
              aria-pressed={mode === "mock"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                mode === "mock"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Mock
            </button>
          </TooltipTrigger>
          <TooltipContent>
            Runs entirely in your browser. No network, no API keys.
          </TooltipContent>
        </Tooltip>

        {/* Backend — only enabled when a URL is configured */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => backendConfigured && setMode("backend")}
              aria-pressed={mode === "backend"}
              disabled={!backendConfigured}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                mode === "backend" && backendConfigured
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
                !backendConfigured && "cursor-not-allowed opacity-50 hover:text-muted-foreground",
              )}
            >
              <Cloud className="h-3.5 w-3.5" />
              Backend
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {backendConfigured
              ? "Calls your real OSINT backend (VITE_OSINT_API_URL)."
              : "Set VITE_OSINT_API_URL in .env to enable real backend scans."}
          </TooltipContent>
        </Tooltip>

        {mode === "mock" && (
          <Badge variant="secondary" className="ml-1 text-[10px] uppercase tracking-wide">
            offline
          </Badge>
        )}
      </div>
    </TooltipProvider>
  );
};

export default OsintModeToggle;
