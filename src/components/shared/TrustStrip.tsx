/* =============================================================================
 * TrustStrip — small reassurance banner
 * -----------------------------------------------------------------------------
 * Bilingual, calming reminder shown above tools and on the dashboard so the
 * user always sees that their data stays local and confidential.
 * Pure presentation — no logic.
 * =========================================================================== */

import { ShieldCheck, Lock } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface TrustStripProps {
  /** Optional compact variant for inside tool pages. */
  compact?: boolean;
}

const TrustStrip = ({ compact = false }: TrustStripProps) => {
  const { lang } = useLanguage();

  const items =
    lang === "hi"
      ? [
          { Icon: ShieldCheck, label: "आपका डेटा सुरक्षित है" },
          { Icon: Lock, label: "कुछ भी संग्रहीत नहीं किया जाता" },
        ]
      : [
          { Icon: ShieldCheck, label: "Your data is सुरक्षित" },
          { Icon: Lock, label: "No data stored on our servers" },
        ];

  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-border bg-accent/40 text-accent-foreground ${
        compact ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"
      }`}
      role="note"
      aria-label="Privacy reassurance"
    >
      {items.map(({ Icon, label }) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-accent-strong" />
          {label}
        </span>
      ))}
    </div>
  );
};

export default TrustStrip;
