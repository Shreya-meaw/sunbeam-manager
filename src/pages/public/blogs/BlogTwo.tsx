import { useLanguage } from "@/context/LanguageContext";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const content = {
  en: {
    title: "Understanding India's IT Act for Cybercrime Victims",
    date: "February 18, 2026",
    body: [
      "India's Information Technology Act, 2000 (amended in 2008) is the primary legislation governing cybercrimes. Understanding its key provisions can empower victims to take swift legal action.",
      "Section 66C — Identity Theft: Fraudulent use of someone's electronic signature, password, or unique identification feature. Punishable with imprisonment up to 3 years and fine up to ₹1 lakh.",
      "Section 66D — Cheating by Personation: Using computer resources to impersonate someone for fraudulent purposes. Carries similar penalties.",
      "Section 67 — Publishing Obscene Material: Covers cases of non-consensual intimate image sharing, punishable with imprisonment and fines.",
      "Section 43 — Unauthorized Access: Covers hacking, data theft, and system damage with compensation provisions.",
      "How to report: File a complaint at cybercrime.gov.in or call the national cybercrime helpline at 1930. You can also visit your nearest cyber cell.",
      "Preserve all evidence — screenshots, emails, URLs, and transaction records — before reporting. Digital evidence is critical for successful prosecution.",
    ],
  },
  hi: {
    title: "साइबर अपराध पीड़ितों के लिए भारत का IT अधिनियम समझना",
    date: "18 फरवरी, 2026",
    body: [
      "भारत का सूचना प्रौद्योगिकी अधिनियम, 2000 (2008 में संशोधित) साइबर अपराधों को नियंत्रित करने वाला प्राथमिक कानून है।",
      "धारा 66C — पहचान की चोरी: किसी के इलेक्ट्रॉनिक हस्ताक्षर, पासवर्ड का धोखाधड़ी से उपयोग। 3 वर्ष तक कारावास और ₹1 लाख तक जुर्माना।",
      "धारा 66D — प्रतिरूपण द्वारा धोखाधड़ी: कंप्यूटर संसाधनों का उपयोग करके किसी का प्रतिरूपण।",
      "धारा 67 — अश्लील सामग्री प्रकाशित करना: गैर-सहमति वाली अंतरंग छवि साझाकरण के मामलों को कवर करता है।",
      "धारा 43 — अनधिकृत पहुँच: हैकिंग, डेटा चोरी और सिस्टम क्षति को कवर करता है।",
      "रिपोर्ट कैसे करें: cybercrime.gov.in पर शिकायत दर्ज करें या राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें।",
      "रिपोर्ट करने से पहले सभी साक्ष्य — स्क्रीनशॉट, ईमेल, URL और लेनदेन रिकॉर्ड — संरक्षित करें।",
    ],
  },
};

const BlogTwo = () => {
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

export default BlogTwo;
