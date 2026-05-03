import { useLanguage } from "@/context/LanguageContext";

const LanguageToggle = ({ size = "sm" }: { size?: "sm" | "md" }) => {
  const { lang, setLang } = useLanguage();
  const padX = size === "md" ? "px-3" : "px-2.5";
  const padY = size === "md" ? "py-1.5" : "py-1";
  const text = size === "md" ? "text-sm" : "text-xs";

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-full border border-border bg-card p-0.5 shadow-soft"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`${padX} ${padY} ${text} rounded-full font-medium transition-colors ${
          lang === "en"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("hi")}
        aria-pressed={lang === "hi"}
        className={`${padX} ${padY} ${text} rounded-full font-medium font-hindi transition-colors ${
          lang === "hi"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        हिंदी
      </button>
    </div>
  );
};

export default LanguageToggle;
