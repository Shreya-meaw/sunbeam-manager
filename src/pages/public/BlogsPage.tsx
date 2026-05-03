import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const blogList = [
  {
    slug: "blog-one",
    title: { en: "How to Identify Fake Profiles on Social Media", hi: "सोशल मीडिया पर नकली प्रोफ़ाइल की पहचान कैसे करें" },
    excerpt: { en: "Learn the key indicators that reveal fake or impersonation profiles across platforms.", hi: "जानें कि कौन से प्रमुख संकेतक प्लेटफ़ॉर्म पर नकली प्रोफ़ाइल को उजागर करते हैं।" },
    image: "https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=600&h=300&fit=crop",
  },
  {
    slug: "blog-two",
    title: { en: "Understanding India's IT Act for Cybercrime Victims", hi: "साइबर अपराध पीड़ितों के लिए भारत का IT अधिनियम समझना" },
    excerpt: { en: "A simplified guide to the legal provisions that protect you against cyber offences in India.", hi: "भारत में साइबर अपराधों से आपकी रक्षा करने वाले कानूनी प्रावधानों की सरल मार्गदर्शिका।" },
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&h=300&fit=crop",
  },
];

const BlogsPage = () => {
  const { lang, t } = useLanguage();

  return (
    <section className="py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-8">{t("blog.title")}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogList.map((blog) => (
            <Link
              key={blog.slug}
              to={`/blogs/${blog.slug}`}
              className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
            >
              <img src={blog.image} alt={blog.title[lang]} className="w-full h-48 object-cover" loading="lazy" />
              <div className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">{blog.title[lang]}</h2>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{blog.excerpt[lang]}</p>
                <Button variant="ghost" size="sm" className="gap-1 px-0 text-primary hover:text-primary">
                  {t("blog.readMore")} <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogsPage;
