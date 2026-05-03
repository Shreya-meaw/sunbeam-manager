import { useState } from "react";
import { Activity, AlertTriangle, Shield, Compass, ArrowRight, RotateCcw, Heart, FileText, Phone, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import OnboardingGuide from "@/features/onboarding/OnboardingGuide";
import RecentScansPanel from "@/components/dashboard/RecentScansPanel";
import TrustStrip from "@/components/shared/TrustStrip";

const DashboardHome = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [showGuide, setShowGuide] = useState(
    () => !localStorage.getItem("traana_onboarding_done")
  );

  const handleSkipGuide = () => {
    localStorage.setItem("traana_onboarding_done", "true");
    setShowGuide(false);
  };

  const handleRestartGuide = () => {
    localStorage.removeItem("traana_onboarding_done");
    setShowGuide(true);
  };

  if (showGuide) {
    return <OnboardingGuide onSkip={handleSkipGuide} />;
  }

  const stats = [
    { label: t("dash.scansCompleted"), value: "0", icon: Activity },
    { label: t("dash.threatsDetected"), value: "0", icon: AlertTriangle },
    { label: t("dash.toolsAvailable"), value: "11", icon: Shield },
  ];

  const quickActions = [
    {
      label: t("dash.action.helpNow"),
      description: t("dash.action.helpNow.desc"),
      path: "/dashboard/incident-navigator",
      icon: Compass,
      highlight: true,
    },
    {
      label: t("dash.action.emailBreach"),
      description: t("dash.action.emailBreach.desc"),
      path: "/dashboard/email-breach",
      icon: AlertTriangle,
    },
    {
      label: t("dash.action.imageRisk"),
      description: t("dash.action.imageRisk.desc"),
      path: "/dashboard/image-risk",
      icon: Shield,
    },
  ];

  const supportActions = [
    {
      label: t("dash.support.emotional"),
      description: t("dash.support.emotional.desc"),
      path: "/dashboard/emotional-support",
      icon: Heart,
    },
    {
      label: t("dash.support.report"),
      description: t("dash.support.report.desc"),
      path: "/dashboard/government-guide",
      icon: FileText,
    },
    {
      label: t("dash.support.evidence"),
      description: t("dash.support.evidence.desc"),
      path: "/dashboard/abuse-report",
      icon: Phone,
    },
  ];

  return (
    <div className="space-y-10 animate-soft-rise">
      {/* Welcome card */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-soft-md p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-trust opacity-[0.06]" />
        <div className="relative flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs text-accent-foreground bg-accent rounded-full px-2.5 py-1 mb-3 border border-border/60">
              <Sparkles className="h-3 w-3" />
              {t("dash.safeSpace")}
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              {t("dash.welcome")}, <span className="text-gradient-trust">{user?.name}</span>
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base max-w-xl leading-relaxed">
              {t("dash.whatToDo.sub")}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRestartGuide}
            className="text-muted-foreground shrink-0"
          >
            <RotateCcw className="h-4 w-4 mr-1" /> {t("dash.restartGuide")}
          </Button>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="surface-card p-5 transition-shadow hover:shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="h-4 w-4 text-muted-foreground" />
              <RiskBadge level="low" />
            </div>
            <div className="text-2xl sm:text-3xl font-semibold">{stat.value}</div>
            <div className="text-xs sm:text-sm text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Primary actions */}
      <section>
        <header className="mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">{t("dash.whatToDo")}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{t("dash.whatToDo.sub")}</p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className={`group relative flex items-start gap-4 rounded-xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                action.highlight
                  ? "border-primary/40 bg-primary/[0.04] hover:bg-primary/[0.07] shadow-soft"
                  : "border-border bg-card hover:border-primary/30 hover:shadow-soft"
              }`}
            >
              {action.highlight && (
                <span className="absolute -top-2 left-4 text-[10px] font-medium uppercase tracking-wider bg-primary text-primary-foreground rounded-full px-2 py-0.5">
                  Start here
                </span>
              )}
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                action.highlight
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-secondary text-foreground"
              }`}>
                <action.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium flex items-center gap-2">
                  {action.label}
                  <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all" />
                </div>
                <div className="text-sm text-muted-foreground mt-1 leading-relaxed">{action.description}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent / pinned scans — only renders when the user has history. */}
      <RecentScansPanel />

      {/* Trust strip — quiet reassurance, bilingual. */}
      <TrustStrip />

      {/* Support & Legal */}
      <section>
        <header className="mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">{t("dash.support.title")}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{t("dash.support.sub")}</p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {supportActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-primary/30 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
                <action.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium flex items-center gap-2">
                  {action.label}
                  <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all" />
                </div>
                <div className="text-sm text-muted-foreground mt-1 leading-relaxed">{action.description}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Emergency helpline */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
            <Phone className="h-4 w-4 text-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">{t("dash.emergency.title")}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t("dash.emergency.lines")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="tel:1930"><Button size="sm" variant="outline">1930</Button></a>
            <a href="tel:181"><Button size="sm" variant="outline">181</Button></a>
            <a href="tel:112"><Button size="sm" variant="default">112</Button></a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardHome;
