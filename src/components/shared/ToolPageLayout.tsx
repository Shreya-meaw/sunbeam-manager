import { ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import TrustStrip from "@/components/shared/TrustStrip";

interface ToolPageLayoutProps {
  /** Translation key (preferred). Falls back to `title` if missing. */
  titleKey?: string;
  descKey?: string;
  /** Raw strings (fallback / backwards-compat). */
  title?: string;
  description?: string;
  icon: ReactNode;
  children: ReactNode;
}

const ToolPageLayout = ({
  titleKey,
  descKey,
  title,
  description,
  icon,
  children,
}: ToolPageLayoutProps) => {
  const { t } = useLanguage();
  // If a key is provided and resolves, use it. Otherwise use the raw string,
  // and as a last resort the key itself (so missing translations are visible).
  const resolvedTitle = titleKey
    ? t(titleKey) === titleKey && title
      ? title
      : t(titleKey)
    : title ?? "";
  const resolvedDesc = descKey
    ? t(descKey) === descKey && description
      ? description
      : t(descKey)
    : description ?? "";

  return (
    <div className="space-y-6 animate-soft-rise">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-soft p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-trust opacity-[0.05]" />
        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-trust text-primary-foreground shadow-soft">
            {icon}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">{resolvedTitle}</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base leading-relaxed">
              {resolvedDesc}
            </p>
          </div>
        </div>
      </div>
      {/* Tiny reassurance banner — keeps trust visible on every tool page. */}
      <TrustStrip compact />
      <div className="surface-card shadow-soft p-5 sm:p-6">{children}</div>
    </div>
  );
};

export default ToolPageLayout;
