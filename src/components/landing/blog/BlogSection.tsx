import { useLanguage } from "@/context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const blogs = [
  {
    title: { en: "How to Identify Fake Profiles on Social Media", hi: "सोशल मीडिया पर नकली प्रोफ़ाइल की पहचान कैसे करें" },
    excerpt: { en: "Learn the key indicators that reveal fake or impersonation profiles across platforms.", hi: "जानें कि कौन से प्रमुख संकेतक प्लेटफ़ॉर्म पर नकली प्रोफ़ाइल को उजागर करते हैं।" },
  },
  {
    title: { en: "Understanding India's IT Act for Cybercrime Victims", hi: "साइबर अपराध पीड़ितों के लिए भारत का IT अधिनियम समझना" },
    excerpt: { en: "A simplified guide to the legal provisions that protect you against cyber offences in India.", hi: "भारत में साइबर अपराधों से आपकी रक्षा करने वाले कानूनी प्रावधानों की सरल मार्गदर्शिका।" },
  },
  {
    title: { en: "5 Steps to Secure Your Digital Identity Today", hi: "आज ही अपनी डिजिटल पहचान सुरक्षित करने के 5 कदम" },
    excerpt: { en: "Practical, actionable steps to strengthen your online security and prevent identity theft.", hi: "अपनी ऑनलाइन सुरक्षा मजबूत करने और पहचान की चोरी रोकने के व्यावहारिक कदम।" },
  },
];

const BlogSection = () => {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section id="blog" className="py-20 px-4">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">{t("blog.title")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {blogs.map((blog, i) => (
            <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="h-40 bg-secondary flex items-center justify-center">
                <span className="text-4xl font-bold text-primary/20">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-foreground mb-2 leading-snug">{blog.title[lang]}</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{blog.excerpt[lang]}</p>
                <Button variant="ghost" size="sm" className="gap-1 px-0 text-primary hover:text-primary">
                  {t("blog.readMore")} <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Button variant="outline" className="rounded-full" onClick={() => navigate("/blogs")}>
            {t("blog.viewAll")}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
