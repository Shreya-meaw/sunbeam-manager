import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

const STORAGE_KEY = "traana_lang";

type Language = "en" | "hi";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  // Navbar
  "nav.features": { en: "Features", hi: "विशेषताएँ" },
  "nav.resources": { en: "Resources", hi: "संसाधन" },
  "nav.blog": { en: "Blog", hi: "ब्लॉग" },
  "nav.community": { en: "Community", hi: "समुदाय" },
  "nav.getStarted": { en: "Get Started", hi: "शुरू करें" },

  // Hero rotating words
  "hero.word.detects": { en: "Detects", hi: "पहचानता है" },
  "hero.word.analyzes": { en: "Analyzes", hi: "विश्लेषण करता है" },
  "hero.word.protects": { en: "Protects", hi: "सुरक्षा करता है" },
  "hero.word.guides": { en: "Guides", hi: "मार्गदर्शन करता है" },
  "hero.word.documents": { en: "Documents", hi: "दस्तावेज़ बनाता है" },

  "hero.desc.detects": { en: "Identify fake profiles, phishing links, and suspicious digital activities before they cause harm.", hi: "नुकसान होने से पहले नकली प्रोफाइल, फ़िशिंग लिंक और संदिग्ध डिजिटल गतिविधियों की पहचान करें।" },
  "hero.desc.analyzes": { en: "AI-powered risk analysis of images, websites, and digital footprints in real time.", hi: "वास्तविक समय में छवियों, वेबसाइटों और डिजिटल फुटप्रिंट का AI-संचालित जोखिम विश्लेषण।" },
  "hero.desc.protects": { en: "Comprehensive digital identity protection with actionable security recommendations.", hi: "कार्रवाई योग्य सुरक्षा सिफारिशों के साथ व्यापक डिजिटल पहचान सुरक्षा।" },
  "hero.desc.guides": { en: "Step-by-step legal and regulatory guidance tailored for Indian cyber law.", hi: "भारतीय साइबर कानून के अनुसार चरण-दर-चरण कानूनी और नियामक मार्गदर्शन।" },
  "hero.desc.documents": { en: "Collect, hash, and preserve digital evidence for legal proceedings.", hi: "कानूनी कार्यवाही के लिए डिजिटल साक्ष्य एकत्र करें, हैश करें और संरक्षित करें।" },

  // Hero options
  "hero.option.fakeProfile": { en: "Fake Profile", hi: "नकली प्रोफ़ाइल" },
  "hero.option.phishingLink": { en: "Phishing Link", hi: "फ़िशिंग लिंक" },
  "hero.option.onlineScam": { en: "Online Scam", hi: "ऑनलाइन धोखाधड़ी" },
  "hero.option.cyberHarassment": { en: "Cyber Harassment", hi: "साइबर उत्पीड़न" },
  "hero.option.dataBreach": { en: "Data Breach", hi: "डेटा उल्लंघन" },
  "hero.option.accountHacked": { en: "Account Hacked", hi: "खाता हैक" },
  "hero.option.blackmail": { en: "Blackmail", hi: "ब्लैकमेल" },
  "hero.option.identityTheft": { en: "Identity Theft", hi: "पहचान की चोरी" },
  "hero.option.financialFraud": { en: "Financial Fraud", hi: "वित्तीय धोखाधड़ी" },
  "hero.option.suspiciousMessage": { en: "Suspicious Message", hi: "संदिग्ध संदेश" },

  // Unveil section
  "unveil.title": { en: "Unveil Traan AI", hi: "Traan AI को जानें" },
  "unveil.step1.title": { en: "Tell Us What Happened", hi: "बताएं क्या हुआ" },
  "unveil.step1.desc": { en: "Select your issue from structured options. Our guided system asks the right questions to understand your situation precisely.", hi: "संरचित विकल्पों से अपनी समस्या चुनें। हमारी मार्गदर्शित प्रणाली आपकी स्थिति को सटीक रूप से समझने के लिए सही प्रश्न पूछती है।" },
  "unveil.step2.title": { en: "AI Risk Analysis", hi: "AI जोखिम विश्लेषण" },
  "unveil.step2.desc": { en: "Our AI engine analyzes your inputs against known threat patterns, breach databases, and behavioral indicators.", hi: "हमारा AI इंजन आपके इनपुट का ज्ञात खतरे पैटर्न, उल्लंघन डेटाबेस और व्यवहार संकेतकों के विरुद्ध विश्लेषण करता है।" },
  "unveil.step3.title": { en: "Protection & Legal Guidance", hi: "सुरक्षा और कानूनी मार्गदर्शन" },
  "unveil.step3.desc": { en: "Receive actionable recommendations, evidence documentation tools, and step-by-step reporting guidance for Indian authorities.", hi: "कार्रवाई योग्य सिफारिशें, साक्ष्य दस्तावेज़ीकरण उपकरण और भारतीय अधिकारियों के लिए चरण-दर-चरण रिपोर्टिंग मार्गदर्शन प्राप्त करें।" },

  // Services
  "services.title": { en: "Our Services", hi: "हमारी सेवाएँ" },
  "services.subtitle": { en: "Comprehensive tools for digital safety and legal compliance.", hi: "डिजिटल सुरक्षा और कानूनी अनुपालन के लिए व्यापक उपकरण।" },
  "services.viewDetails": { en: "View Details", hi: "विवरण देखें" },
  "services.getHelp": { en: "Get Help", hi: "सहायता प्राप्त करें" },
  "services.learnMore": { en: "Learn More", hi: "और जानें" },

  "services.incidentNav.title": { en: "Incident Navigator", hi: "घटना नेविगेटर" },
  "services.incidentNav.desc": { en: "Structured decision-based routing to identify threats and guide your response.", hi: "खतरों की पहचान करने और आपकी प्रतिक्रिया का मार्गदर्शन करने के लिए संरचित निर्णय-आधारित रूटिंग।" },
  "services.imageRisk.title": { en: "Image Risk Analyzer", hi: "छवि जोखिम विश्लेषक" },
  "services.imageRisk.desc": { en: "Detect manipulated images, deepfakes, and hidden metadata threats.", hi: "हेरफेर की गई छवियों, डीपफेक और छिपे मेटाडेटा खतरों का पता लगाएं।" },
  "services.emailBreach.title": { en: "Email Breach Checker", hi: "ईमेल उल्लंघन जाँचकर्ता" },
  "services.emailBreach.desc": { en: "Find out if your email has been exposed in known data breaches.", hi: "पता लगाएं कि आपका ईमेल ज्ञात डेटा उल्लंघनों में उजागर हुआ है या नहीं।" },
  "services.websiteSafety.title": { en: "Website Safety Checker", hi: "वेबसाइट सुरक्षा जाँचकर्ता" },
  "services.websiteSafety.desc": { en: "Verify whether a website is legitimate or a phishing attempt.", hi: "सत्यापित करें कि कोई वेबसाइट वैध है या फ़िशिंग प्रयास।" },
  "services.abuseReport.title": { en: "Abuse Report & Evidence", hi: "दुर्व्यवहार रिपोर्ट और साक्ष्य" },
  "services.abuseReport.desc": { en: "Collect, document, and preserve evidence of online abuse systematically.", hi: "ऑनलाइन दुर्व्यवहार के साक्ष्य को व्यवस्थित रूप से एकत्र, दस्तावेज़ और संरक्षित करें।" },
  "services.govGuide.title": { en: "Government Reporting Guide", hi: "सरकारी रिपोर्टिंग मार्गदर्शिका" },
  "services.govGuide.desc": { en: "Step-by-step instructions to report cybercrimes to Indian authorities.", hi: "भारतीय अधिकारियों को साइबर अपराध की रिपोर्ट करने के लिए चरण-दर-चरण निर्देश।" },

  // Why Trust Us
  "trust.title": { en: "Why Trust Traan AI", hi: "Traan AI पर भरोसा क्यों करें" },
  "trust.subtitle": { en: "Built with security, transparency, and user safety at the core.", hi: "सुरक्षा, पारदर्शिता और उपयोगकर्ता सुरक्षा को केंद्र में रखकर बनाया गया।" },
  "trust.privacy.title": { en: "Data Privacy First", hi: "डेटा गोपनीयता पहले" },
  "trust.privacy.desc": { en: "Your data is encrypted and never shared with third parties. We follow strict data protection protocols.", hi: "आपका डेटा एन्क्रिप्ट किया गया है और कभी तीसरे पक्ष के साथ साझा नहीं किया जाता।" },
  "trust.ai.title": { en: "AI-Powered Accuracy", hi: "AI-संचालित सटीकता" },
  "trust.ai.desc": { en: "Advanced machine learning models trained on real-world cyber threat data for precise analysis.", hi: "सटीक विश्लेषण के लिए वास्तविक साइबर खतरे डेटा पर प्रशिक्षित उन्नत मशीन लर्निंग मॉडल।" },
  "trust.legal.title": { en: "Legal Compliance", hi: "कानूनी अनुपालन" },
  "trust.legal.desc": { en: "Aligned with Indian IT Act, CERT-In guidelines, and cybercrime reporting procedures.", hi: "भारतीय IT अधिनियम, CERT-In दिशानिर्देशों और साइबर अपराध रिपोर्टिंग प्रक्रियाओं के अनुरूप।" },
  "trust.support.title": { en: "24/7 Guidance", hi: "24/7 मार्गदर्शन" },
  "trust.support.desc": { en: "Always-available tools and resources to help you respond to digital threats at any hour.", hi: "किसी भी समय डिजिटल खतरों का जवाब देने में आपकी मदद के लिए हमेशा उपलब्ध उपकरण और संसाधन।" },

  // Blog
  "blog.title": { en: "Latest Insights", hi: "नवीनतम जानकारी" },
  "blog.readMore": { en: "Read More", hi: "और पढ़ें" },
  "blog.viewAll": { en: "View All Posts", hi: "सभी पोस्ट देखें" },

  // FAQ
  "faq.title": { en: "Frequently Asked Questions", hi: "अक्सर पूछे जाने वाले प्रश्न" },
  "faq.subtitle": { en: "Everything you need to know about Traan AI.", hi: "Traan AI के बारे में वह सब कुछ जो आपको जानना चाहिए।" },

  // Connect
  "connect.title": { en: "Ready to Protect Your Digital Identity?", hi: "अपनी डिजिटल पहचान की सुरक्षा के लिए तैयार हैं?" },
  "connect.subtitle": { en: "Start using Traan AI today — no technical expertise required.", hi: "आज ही Traan AI का उपयोग शुरू करें — किसी तकनीकी विशेषज्ञता की आवश्यकता नहीं।" },

  // Footer
  "footer.disclaimer": { en: "Traan AI provides informational guidance and does not replace professional legal advice.", hi: "Traan AI सूचनात्मक मार्गदर्शन प्रदान करता है और पेशेवर कानूनी सलाह का स्थान नहीं लेता।" },
  "footer.services": { en: "Services", hi: "सेवाएँ" },
  "footer.community": { en: "Community", hi: "समुदाय" },
  "footer.resources": { en: "Resources", hi: "संसाधन" },
  "footer.legal": { en: "Legal", hi: "कानूनी" },
  "footer.helplines": { en: "Government Helplines", hi: "सरकारी हेल्पलाइन" },
  "footer.contact": { en: "Contact", hi: "संपर्क" },
  "footer.privacyPolicy": { en: "Privacy Policy", hi: "गोपनीयता नीति" },
  "footer.terms": { en: "Terms of Service", hi: "सेवा की शर्तें" },
  "footer.forum": { en: "Forum", hi: "फोरम" },
  "footer.discord": { en: "Discord", hi: "डिस्कॉर्ड" },
  "footer.docs": { en: "Documentation", hi: "दस्तावेज़" },
  "footer.apiRef": { en: "API Reference", hi: "API संदर्भ" },

  // Floating
  "floating.help": { en: "Help", hi: "सहायता" },
  "floating.chat": { en: "Chat", hi: "चैट" },
  "floating.talkHuman": { en: "Talk to Human", hi: "इंसान से बात करें" },
  "floating.helplineNumbers": { en: "Government Helpline Numbers", hi: "सरकारी हेल्पलाइन नंबर" },
  "floating.contactEmail": { en: "Contact Email", hi: "संपर्क ईमेल" },

  // Dashboard
  "dash.welcome": { en: "Welcome back", hi: "वापसी पर स्वागत है" },
  "dash.safeSpace": { en: "You're in a safe space. Let's help you take the next step.", hi: "आप एक सुरक्षित स्थान पर हैं। आइए अगला कदम उठाने में आपकी मदद करें।" },
  "dash.restartGuide": { en: "Restart Guide", hi: "गाइड पुनः प्रारंभ करें" },
  "dash.scansCompleted": { en: "Scans Completed", hi: "पूर्ण किए गए स्कैन" },
  "dash.threatsDetected": { en: "Threats Detected", hi: "पाए गए खतरे" },
  "dash.toolsAvailable": { en: "Tools Available", hi: "उपलब्ध उपकरण" },
  "dash.whatToDo": { en: "What would you like to do?", hi: "आप क्या करना चाहेंगे?" },
  "dash.whatToDo.sub": { en: "Pick an action below — no technical knowledge needed.", hi: "नीचे एक क्रिया चुनें — किसी तकनीकी जानकारी की आवश्यकता नहीं।" },
  "dash.action.helpNow": { en: "I Need Help Now", hi: "मुझे अभी सहायता चाहिए" },
  "dash.action.helpNow.desc": { en: "Tell us what happened — we'll guide you to the right tool", hi: "हमें बताएं क्या हुआ — हम आपको सही उपकरण तक पहुंचाएंगे" },
  "dash.action.emailBreach": { en: "Check Email Breaches", hi: "ईमेल उल्लंघन जांचें" },
  "dash.action.emailBreach.desc": { en: "See if your email was found in a data leak", hi: "देखें कि क्या आपका ईमेल किसी डेटा लीक में पाया गया" },
  "dash.action.imageRisk": { en: "Analyze an Image", hi: "एक छवि का विश्लेषण करें" },
  "dash.action.imageRisk.desc": { en: "Check if an image has been tampered with", hi: "जांचें कि क्या किसी छवि से छेड़छाड़ की गई है" },
  "dash.support.title": { en: "Support & Legal Actions", hi: "सहायता और कानूनी कार्रवाई" },
  "dash.support.sub": { en: "These tools help you document, report, and recover.", hi: "ये उपकरण आपको दस्तावेज़, रिपोर्ट और पुनः प्राप्त करने में मदद करते हैं।" },
  "dash.support.emotional": { en: "Emotional Support", hi: "भावनात्मक सहायता" },
  "dash.support.emotional.desc": { en: "Talk to someone or get calming guidance", hi: "किसी से बात करें या शांत मार्गदर्शन प्राप्त करें" },
  "dash.support.report": { en: "File a Report", hi: "रिपोर्ट दर्ज करें" },
  "dash.support.report.desc": { en: "Step-by-step guide to report to authorities", hi: "अधिकारियों को रिपोर्ट करने के लिए चरण-दर-चरण मार्गदर्शिका" },
  "dash.support.evidence": { en: "Collect Evidence", hi: "साक्ष्य एकत्र करें" },
  "dash.support.evidence.desc": { en: "Save and hash digital proof for your case", hi: "अपने मामले के लिए डिजिटल प्रमाण सहेजें और हैश करें" },
  "dash.emergency.title": { en: "Need immediate help?", hi: "तुरंत सहायता चाहिए?" },
  "dash.emergency.lines": { en: "Cybercrime Helpline: 1930 · Women Helpline: 181 · Police: 112", hi: "साइबर अपराध हेल्पलाइन: 1930 · महिला हेल्पलाइन: 181 · पुलिस: 112" },

  // Tool page titles & descriptions (security tools)
  "tool.osint.title": { en: "OSINT Intelligence", hi: "OSINT इंटेलिजेंस" },
  "tool.osint.desc": { en: "Analyze any digital input — username, email, image, URL or phone — for footprint, breaches, impersonation, malicious activity and content misuse.", hi: "किसी भी डिजिटल इनपुट — उपयोगकर्ता नाम, ईमेल, छवि, URL या फ़ोन — का विश्लेषण करें: डिजिटल फुटप्रिंट, उल्लंघन, नकल, दुर्भावनापूर्ण गतिविधि और सामग्री दुरुपयोग।" },
  "tool.osintHistory.title": { en: "Scan History", hi: "स्कैन इतिहास" },
  "tool.osintHistory.desc": { en: "Revisit your past OSINT reports. Stored locally on this device.", hi: "अपनी पिछली OSINT रिपोर्ट देखें। इस डिवाइस पर स्थानीय रूप से संग्रहीत।" },
  "tool.imageRisk.title": { en: "Image Risk Analyzer", hi: "छवि जोखिम विश्लेषक" },
  "tool.imageRisk.desc": { en: "Analyze images for manipulation, deepfakes, and embedded metadata threats.", hi: "हेरफेर, डीपफेक और छिपे मेटाडेटा खतरों के लिए छवियों का विश्लेषण करें।" },
  "tool.emailBreach.title": { en: "Email Breach Checker", hi: "ईमेल उल्लंघन जाँचकर्ता" },
  "tool.emailBreach.desc": { en: "Discover if your email has been exposed in known data breaches.", hi: "जानें कि क्या आपका ईमेल ज्ञात डेटा उल्लंघनों में उजागर हुआ है।" },
  "tool.websiteSafety.title": { en: "Website Safety Checker", hi: "वेबसाइट सुरक्षा जाँचकर्ता" },
  "tool.websiteSafety.desc": { en: "Verify if a website is legitimate or a phishing attempt.", hi: "सत्यापित करें कि कोई वेबसाइट वैध है या फ़िशिंग प्रयास।" },
  "tool.usernameOSINT.title": { en: "Username OSINT Checker", hi: "उपयोगकर्ता नाम OSINT जाँचकर्ता" },
  "tool.usernameOSINT.desc": { en: "Check if someone is impersonating you across social platforms.", hi: "जांचें कि क्या कोई सोशल प्लेटफ़ॉर्म पर आपकी नकल कर रहा है।" },
  "tool.reverseImage.title": { en: "Reverse Image Search", hi: "रिवर्स छवि खोज" },
  "tool.reverseImage.desc": { en: "Find where your images appear across the internet.", hi: "पता लगाएं कि आपकी छवियाँ इंटरनेट पर कहाँ दिखाई देती हैं।" },
  "tool.govGuide.title": { en: "Government Reporting Guide", hi: "सरकारी रिपोर्टिंग मार्गदर्शिका" },
  "tool.govGuide.desc": { en: "Step-by-step guide to report cybercrimes to Indian authorities.", hi: "भारतीय अधिकारियों को साइबर अपराध की रिपोर्ट करने की चरण-दर-चरण मार्गदर्शिका।" },
  "tool.abuseReport.title": { en: "Abuse Report Submission", hi: "दुर्व्यवहार रिपोर्ट जमा करना" },
  "tool.abuseReport.desc": { en: "Collect and preserve evidence of online abuse systematically.", hi: "ऑनलाइन दुर्व्यवहार के साक्ष्य को व्यवस्थित रूप से एकत्र और संरक्षित करें।" },
  "tool.fingerprint.title": { en: "Digital Fingerprint Hash Tool", hi: "डिजिटल फिंगरप्रिंट हैश टूल" },
  "tool.fingerprint.desc": { en: "Generate cryptographic hashes for evidence verification and legal proceedings.", hi: "साक्ष्य सत्यापन और कानूनी कार्यवाही के लिए क्रिप्टोग्राफिक हैश उत्पन्न करें।" },
  "tool.smartUpload.title": { en: "Smart Upload Risk Analyzer", hi: "स्मार्ट अपलोड जोखिम विश्लेषक" },
  "tool.smartUpload.desc": { en: "Upload files for comprehensive AI-powered risk analysis.", hi: "व्यापक AI-संचालित जोखिम विश्लेषण के लिए फ़ाइलें अपलोड करें।" },
  "tool.emotionalSupport.title": { en: "Emotional Support Assistant", hi: "भावनात्मक सहायता सहायक" },
  "tool.emotionalSupport.desc": { en: "Access coping resources, helplines, and emotional support guidance.", hi: "सामना करने के संसाधनों, हेल्पलाइनों और भावनात्मक सहायता मार्गदर्शन तक पहुँच।" },
  "tool.incidentNav.title": { en: "Incident Navigator", hi: "घटना नेविगेटर" },
  "tool.incidentNav.desc": { en: "Tell us what happened — we'll guide you to the right next step.", hi: "हमें बताएं क्या हुआ — हम आपको सही अगले कदम तक मार्गदर्शन करेंगे।" },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const isValidLang = (v: unknown): v is Language => v === "en" || v === "hi";

const readStoredLang = (): Language => {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLang(stored)) return stored;
  } catch {
    /* localStorage may be unavailable (private mode) — fall through */
  }
  return "en";
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  // Lazy init so the first render already uses the persisted language —
  // no flash of English on hard reloads or after login redirects.
  const [lang, setLangState] = useState<Language>(readStoredLang);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore — selection still applies for this session */
    }
  }, []);

  // Reflect the active language on the <html> element for a11y / fonts.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  // Keep multiple tabs / windows in sync. The `storage` event fires in every
  // OTHER tab on the same origin whenever localStorage is mutated.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      // Ignore unrelated keys, but allow the whole-storage clear case
      // (e.key === null) which means another tab cleared localStorage.
      if (e.key !== null && e.key !== STORAGE_KEY) return;
      if (e.newValue === null) {
        // Key was removed / storage cleared — fall back to default.
        setLangState("en");
        return;
      }
      if (isValidLang(e.newValue)) {
        setLangState(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const t = useCallback(
    (key: string): string => translations[key]?.[lang] || key,
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <div className={lang === "hi" ? "font-hindi" : ""}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

const fallbackLanguage: LanguageContextType = {
  lang: "en",
  setLang: () => {},
  t: (key: string) => translations[key]?.en || key,
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Build a component stack to help locate the offending caller.
    const stack = new Error().stack?.split("\n").slice(2, 6).join("\n") ?? "";
    console.error(
      "[LanguageContext] useLanguage() was called outside of <LanguageProvider>. " +
        "Falling back to English. Ensure <LanguageProvider> wraps all routes in App.tsx.\n" +
        stack
    );
    return fallbackLanguage;
  }
  return context;
};
