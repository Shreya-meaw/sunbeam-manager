import { useLanguage } from "@/context/LanguageContext";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const content = {
  en: {
    title: "How to Identify Fake Profiles on Social Media",
    date: "February 20, 2026",
    body: [
      "Social media has become a primary target for impersonation and fraud. Fake profiles are used to deceive individuals, steal personal information, and even conduct financial scams.",
      "Here are the key indicators to watch for:",
      "1. Profile Age & Activity — Newly created accounts with little history are a red flag. Check the account creation date and posting frequency.",
      "2. Profile Photo — Use reverse image search tools to verify profile pictures. Stock photos or stolen images are commonly used.",
      "3. Connection Patterns — Fake accounts often have a disproportionate follower-to-following ratio and few meaningful interactions.",
      "4. Content Quality — Look for generic, copied, or AI-generated content. Authentic profiles tend to share personal, varied content.",
      "5. Verification Badges — While not foolproof, verified badges on major platforms add a layer of credibility.",
      "If you suspect a profile is fake, report it immediately through the platform's reporting mechanism and document any interactions as evidence.",
    ],
  },
  hi: {
    title: "सोशल मीडिया पर नकली प्रोफ़ाइल की पहचान कैसे करें",
    date: "20 फरवरी, 2026",
    body: [
      "सोशल मीडिया प्रतिरूपण और धोखाधड़ी का प्राथमिक लक्ष्य बन गया है। नकली प्रोफ़ाइल का उपयोग व्यक्तियों को धोखा देने, व्यक्तिगत जानकारी चुराने और वित्तीय घोटाले करने के लिए किया जाता है।",
      "यहाँ ध्यान देने योग्य प्रमुख संकेतक हैं:",
      "1. प्रोफ़ाइल आयु और गतिविधि — कम इतिहास वाले नए बनाए गए खाते एक चेतावनी संकेत हैं।",
      "2. प्रोफ़ाइल फ़ोटो — प्रोफ़ाइल चित्रों को सत्यापित करने के लिए रिवर्स इमेज सर्च टूल का उपयोग करें।",
      "3. कनेक्शन पैटर्न — नकली खातों में अक्सर असंतुलित फॉलोअर-टू-फॉलोइंग अनुपात होता है।",
      "4. सामग्री गुणवत्ता — सामान्य, कॉपी की गई या AI-जनित सामग्री देखें।",
      "5. सत्यापन बैज — हालांकि पूर्ण प्रमाण नहीं, प्रमुख प्लेटफ़ॉर्म पर सत्यापित बैज विश्वसनीयता जोड़ते हैं।",
      "यदि आपको संदेह है कि कोई प्रोफ़ाइल नकली है, तो तुरंत प्लेटफ़ॉर्म की रिपोर्टिंग प्रणाली के माध्यम से इसकी रिपोर्ट करें।",
    ],
  },
};

const BlogOne = () => {
  const { lang } = useLanguage();
  const c = content[lang];

  return (
    <article className="py-16 px-6">
      <div className="max-w-3xl mx-auto">
        <Link to="/blogs">
          <Button variant="ghost" size="sm" className="gap-1 mb-6 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to blogs
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-foreground mb-2">{c.title}</h1>
        <p className="text-sm text-muted-foreground mb-8">{c.date}</p>
        <div className="space-y-4">
          {c.body.map((para, i) => (
            <p key={i} className="text-foreground/90 leading-relaxed">{para}</p>
          ))}
        </div>
      </div>
    </article>
  );
};

export default BlogOne;
