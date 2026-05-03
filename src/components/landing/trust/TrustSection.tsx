import { useLanguage } from "@/context/LanguageContext";
import { Lock, Brain, Scale, HeadphonesIcon } from "lucide-react";

const trustItems = [
  { titleKey: "trust.privacy.title", descKey: "trust.privacy.desc", icon: Lock },
  { titleKey: "trust.ai.title", descKey: "trust.ai.desc", icon: Brain },
  { titleKey: "trust.legal.title", descKey: "trust.legal.desc", icon: Scale },
  { titleKey: "trust.support.title", descKey: "trust.support.desc", icon: HeadphonesIcon },
];

const TrustSection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-20 px-4 bg-secondary">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">{t("trust.title")}</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{t("trust.subtitle")}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustItems.map((item) => (
            <div key={item.titleKey} className="p-6 rounded-xl border border-border bg-card text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <item.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{t(item.titleKey)}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t(item.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
