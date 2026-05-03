import { useLanguage } from "@/context/LanguageContext";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: { en: "What is Traan AI?", hi: "Traan AI क्या है?" },
    a: { en: "Traan AI is a cybersecurity platform that helps individuals detect fake profiles, analyze suspicious content, check for data breaches, and get guided legal reporting assistance — all powered by AI.", hi: "Traan AI एक साइबर सुरक्षा प्लेटफ़ॉर्म है जो व्यक्तियों को नकली प्रोफ़ाइल का पता लगाने, संदिग्ध सामग्री का विश्लेषण करने, डेटा उल्लंघनों की जाँच करने और AI-संचालित कानूनी रिपोर्टिंग सहायता प्राप्त करने में मदद करता है।" },
  },
  {
    q: { en: "Is my data safe on Traan AI?", hi: "क्या Traan AI पर मेरा डेटा सुरक्षित है?" },
    a: { en: "Yes. We follow strict data protection protocols. Your uploaded files and personal information are encrypted and never shared with third parties.", hi: "हाँ। हम सख्त डेटा सुरक्षा प्रोटोकॉल का पालन करते हैं। आपकी अपलोड की गई फ़ाइलें और व्यक्तिगत जानकारी एन्क्रिप्ट की जाती हैं और कभी तीसरे पक्ष के साथ साझा नहीं की जाती।" },
  },
  {
    q: { en: "Do I need technical knowledge to use the tools?", hi: "क्या उपकरणों का उपयोग करने के लिए मुझे तकनीकी ज्ञान चाहिए?" },
    a: { en: "Not at all. Our Incident Navigator guides you step-by-step based on what happened to you. No technical expertise required.", hi: "बिल्कुल नहीं। हमारा इंसिडेंट नेविगेटर आपके साथ क्या हुआ उसके आधार पर चरण-दर-चरण मार्गदर्शन करता है।" },
  },
  {
    q: { en: "Is Traan AI free to use?", hi: "क्या Traan AI मुफ्त है?" },
    a: { en: "Traan AI offers a free tier with essential tools. Premium features including advanced OSINT analysis and priority support are available with a subscription.", hi: "Traan AI आवश्यक उपकरणों के साथ एक मुफ्त टियर प्रदान करता है। उन्नत OSINT विश्लेषण और प्राथमिकता समर्थन सहित प्रीमियम सुविधाएँ सदस्यता के साथ उपलब्ध हैं।" },
  },
  {
    q: { en: "Can I report cybercrimes through Traan AI?", hi: "क्या मैं Traan AI के माध्यम से साइबर अपराध की रिपोर्ट कर सकता हूँ?" },
    a: { en: "Traan AI provides detailed guidance for reporting cybercrimes to Indian authorities including cybercrime.gov.in, local police, and relevant regulatory bodies.", hi: "Traan AI भारतीय अधिकारियों जैसे cybercrime.gov.in, स्थानीय पुलिस और संबंधित नियामक निकायों को साइबर अपराध की रिपोर्ट करने के लिए विस्तृत मार्गदर्शन प्रदान करता है।" },
  },
  {
    q: { en: "What makes the Incident Navigator different from a chatbot?", hi: "इंसिडेंट नेविगेटर चैटबॉट से कैसे अलग है?" },
    a: { en: "The Incident Navigator is a structured, decision-based routing system. It asks specific questions and routes you to the exact tool you need — no open-ended conversation, just precise action.", hi: "इंसिडेंट नेविगेटर एक संरचित, निर्णय-आधारित रूटिंग सिस्टम है। यह विशिष्ट प्रश्न पूछता है और आपको सटीक उपकरण तक पहुँचाता है।" },
  },
];

const FAQSection = () => {
  const { lang, t } = useLanguage();

  return (
    <section id="faq" className="py-20 px-4 bg-secondary">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">{t("faq.title")}</h2>
          <p className="text-muted-foreground text-lg">{t("faq.subtitle")}</p>
        </div>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="rounded-lg border border-border bg-card px-6">
              <AccordionTrigger className="text-left font-medium hover:no-underline">{faq.q[lang]}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a[lang]}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQSection;
