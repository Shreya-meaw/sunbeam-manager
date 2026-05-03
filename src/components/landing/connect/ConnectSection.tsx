import { useLanguage } from "@/context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const ConnectSection = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto text-center max-w-2xl">
        <h2 className="text-3xl font-bold text-foreground mb-4">{t("connect.title")}</h2>
        <p className="text-muted-foreground text-lg mb-8">{t("connect.subtitle")}</p>
        <Button size="lg" onClick={() => navigate("/register")} className="gap-2">
          {t("nav.getStarted")} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
};

export default ConnectSection;
