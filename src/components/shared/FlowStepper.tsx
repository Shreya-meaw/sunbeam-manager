/* =============================================================================
 * FlowStepper — Landing → Dashboard → Scan → Result
 * -----------------------------------------------------------------------------
 * Lightweight horizontal stepper showing where the user is in the core flow.
 * Auto-derives the active step from the current pathname so it's drop-in.
 *
 * Steps:
 *   1. Landing   — "/"
 *   2. Dashboard — "/dashboard"
 *   3. Scan      — "/dashboard/osint" (or any tool page)
 *   4. Result    — when an OSINT result/history detail is being viewed
 *
 * Pure UI — no state. Bilingual via LanguageContext.
 * =========================================================================== */

import { useLocation, Link } from "react-router-dom";
import { Home, LayoutDashboard, ScanSearch, FileBarChart2, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

type StepKey = "landing" | "dashboard" | "scan" | "result";

interface Step {
  key: StepKey;
  label: { en: string; hi: string };
  Icon: typeof Home;
  to: string;
}

const STEPS: Step[] = [
  { key: "landing",   label: { en: "Landing",   hi: "मुखपृष्ठ" }, Icon: Home,            to: "/" },
  { key: "dashboard", label: { en: "Dashboard", hi: "डैशबोर्ड" }, Icon: LayoutDashboard, to: "/dashboard" },
  { key: "scan",      label: { en: "Scan",      hi: "स्कैन" },     Icon: ScanSearch,       to: "/dashboard/osint" },
  { key: "result",    label: { en: "Result",    hi: "परिणाम" },    Icon: FileBarChart2,    to: "/dashboard/osint/history" },
];

/** Map a pathname to the active step index. */
const detectStep = (pathname: string): number => {
  // Result: viewing a saved scan or actively viewing a generated report.
  // We treat the dedicated history detail route as "Result".
  if (/^\/dashboard\/osint\/history\/[^/]+/.test(pathname)) return 3;
  // Scan: any tool page under /dashboard/<tool> (excluding the dashboard home).
  if (pathname === "/dashboard/osint" || pathname.startsWith("/dashboard/osint/")) return 2;
  if (pathname.startsWith("/dashboard/") && pathname !== "/dashboard") return 2;
  if (pathname === "/dashboard") return 1;
  return 0;
};

const FlowStepper = () => {
  const { lang } = useLanguage();
  const { pathname } = useLocation();
  const activeIdx = detectStep(pathname);

  return (
    <nav
      aria-label="Application flow"
      className="w-full border-b border-border bg-card/60 backdrop-blur-sm"
    >
      <ol className="mx-auto flex w-full max-w-6xl items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 overflow-x-auto">
        {STEPS.map((step, idx) => {
          const isActive = idx === activeIdx;
          const isComplete = idx < activeIdx;
          const isClickable = isComplete || isActive;
          const label = step.label[lang];

          const content = (
            <div
              className={cn(
                "flex items-center gap-2 rounded-full px-2.5 py-1 transition-colors whitespace-nowrap",
                isActive && "bg-primary/10 text-primary",
                isComplete && "text-foreground hover:bg-muted",
                !isActive && !isComplete && "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
                  isActive && "border-primary bg-primary text-primary-foreground",
                  isComplete && "border-[hsl(var(--risk-low))] bg-[hsl(var(--risk-low))] text-primary-foreground",
                  !isActive && !isComplete && "border-border bg-background",
                )}
                aria-hidden
              >
                {isComplete ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <step.Icon className="h-3.5 w-3.5 hidden sm:inline" aria-hidden />
              <span className="text-xs font-medium">{label}</span>
            </div>
          );

          return (
            <li key={step.key} className="flex items-center gap-1 sm:gap-2">
              {isClickable ? (
                <Link
                  to={step.to}
                  aria-current={isActive ? "step" : undefined}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                >
                  {content}
                </Link>
              ) : (
                <div aria-disabled="true">{content}</div>
              )}
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-4 sm:w-8 shrink-0",
                    idx < activeIdx ? "bg-[hsl(var(--risk-low))]" : "bg-border",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default FlowStepper;
