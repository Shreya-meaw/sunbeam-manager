import { Outlet, Link } from "react-router-dom";
import { Shield, Lock } from "lucide-react";
import LanguageToggle from "@/components/shared/LanguageToggle";
import { useLanguage } from "@/context/LanguageContext";

const AuthLayout = () => {
  const { t } = useLanguage();
  const isHindi = t("nav.features") === "विशेषताएँ";

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 bg-calm overflow-hidden">
      {/* Soft decorative trust glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 h-[420px] w-[420px] rounded-full bg-trust opacity-[0.10] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-40 h-[420px] w-[420px] rounded-full bg-trust opacity-[0.08] blur-3xl"
      />

      {/* Top-right language toggle */}
      <div className="absolute top-4 right-4 z-10">
        <LanguageToggle />
      </div>

      <div className="relative w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-trust shadow-soft">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-gradient-trust">Traan AI</span>
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            {isHindi ? "डिजिटल सुरक्षा, सरल बनाई गई" : "Digital safety, made simple"}
          </p>
        </div>

        {/* Reassurance pill */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-accent-foreground shadow-soft">
            <Lock className="h-3.5 w-3.5" />
            <span>
              {isHindi
                ? "निजी और गोपनीय — केवल आप अपना डेटा देख सकते हैं"
                : "Private & confidential — only you see your data"}
            </span>
          </div>
        </div>

        <Outlet />

        <p className="text-center text-xs text-muted-foreground">
          {isHindi
            ? "जारी रखकर, आप हमारी शर्तों और गोपनीयता नीति से सहमत होते हैं।"
            : "By continuing, you agree to our terms and privacy policy."}
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
