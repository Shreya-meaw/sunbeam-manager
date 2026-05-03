import { useLanguage } from "@/context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const services = [
  { titleKey: "services.incidentNav.title", descKey: "services.incidentNav.desc", btnKey: "services.viewDetails", path: "/dashboard/incident-navigator", image: "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=600&h=400&fit=crop" },
  { titleKey: "services.imageRisk.title", descKey: "services.imageRisk.desc", btnKey: "services.getHelp", path: "/dashboard/image-risk", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&h=400&fit=crop" },
  { titleKey: "services.emailBreach.title", descKey: "services.emailBreach.desc", btnKey: "services.viewDetails", path: "/dashboard/email-breach", image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&h=400&fit=crop" },
  { titleKey: "services.websiteSafety.title", descKey: "services.websiteSafety.desc", btnKey: "services.learnMore", path: "/dashboard/website-safety", image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=600&h=400&fit=crop" },
  { titleKey: "services.abuseReport.title", descKey: "services.abuseReport.desc", btnKey: "services.getHelp", path: "/dashboard/abuse-report", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop" },
  { titleKey: "services.govGuide.title", descKey: "services.govGuide.desc", btnKey: "services.learnMore", path: "/dashboard/government-guide", image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&h=400&fit=crop" },
];

const ServicesSection = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section id="services" className="py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-foreground mb-2">{t("services.title")}</h2>
          <p className="text-muted-foreground text-lg">{t("services.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((svc) => (
            <div
              key={svc.titleKey}
              className="flex rounded-2xl border border-border bg-card shadow-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <img
                src={svc.image}
                alt={t(svc.titleKey)}
                className="w-36 md:w-44 object-cover flex-shrink-0 grayscale"
                loading="lazy"
              />
              <div className="p-5 flex flex-col justify-center">
                <h3 className="text-lg font-semibold text-foreground mb-1">{t(svc.titleKey)}</h3>
                <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{t(svc.descKey)}</p>
                <Button variant="outline" size="sm" className="rounded-full w-fit" onClick={() => navigate(svc.path)}>
                  {t(svc.btnKey)}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
