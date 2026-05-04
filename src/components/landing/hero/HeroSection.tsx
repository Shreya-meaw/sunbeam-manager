import { useState, useEffect, useCallback } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, CheckCircle, ShieldCheck, HeartHandshake } from "lucide-react";

const rotatingKeys = ["detects", "analyzes", "protects", "guides", "documents"] as const;

const issueOptions = [
  { key: "fakeProfile", icon: "01", img: "https://www.shutterstock.com/image-vector/vector-illustration-fake-account-icon-260nw-2565053159.jpg" },
  { key: "phishingLink", icon: "02", img: "https://cdn-icons-png.flaticon.com/512/3067/3067762.png" },
  { key: "onlineScam", icon: "03", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2lZdkOFntTu_oaBBbNxwFKd4HFfd88xa23g&s" },
  { key: "cyberHarassment", icon: "04", img: "https://www.shutterstock.com/image-vector/cyberbullying-icon-social-media-harassment-600nw-2474849413.jpg" },
  { key: "dataBreach", icon: "05", img: "https://www.shutterstock.com/image-vector/data-breach-information-leak-vector-600nw-2374344805.jpg" },
  { key: "accountHacked", icon: "06", img: "https://t4.ftcdn.net/jpg/15/46/13/51/360_F_1546135182_ZcQ5CBQygGqCuXSeL3S9evcZcUwmHnYD.jpg" },
  { key: "blackmail", icon: "07", img: "https://www.shutterstock.com/image-vector/blackmail-icon-glyph-vector-illustration-600nw-2664815239.jpg" },
  { key: "identityTheft", icon: "08", img: "https://www.shutterstock.com/image-vector/identity-theft-icon-element-design-600nw-2640072673.jpg" },
  { key: "financialFraud", icon: "09", img: "https://media.istockphoto.com/id/1140555600/vector/financial-fraud-line-icon-concept-financial-fraud-flat-vector-symbol-sign-outline.jpg?s=612x612&w=0&k=20&c=S3IDxInCwYBzVyb2KzMsnrzOq3eHQYN_9yB2Avt5CfM=" },
  { key: "suspiciousMessage", icon: "10", img: "https://cdn-icons-png.freepik.com/512/260/260145.png" },
];

const issueQuestions: Record<string, string[]> = {
  fakeProfile: ["Where did you find the fake profile?", "Is it impersonating you or someone you know?", "Do you have screenshots of the profile?"],
  phishingLink: ["Where did you receive this link?", "Did you click the link?", "Did you enter any credentials?"],
  onlineScam: ["What type of scam was it?", "Did you make any payments?", "Do you have transaction records?"],
  cyberHarassment: ["Which platform is this happening on?", "How long has this been going on?", "Do you know the harasser?"],
  dataBreach: ["Which service was breached?", "What data may have been exposed?", "Have you changed your passwords?"],
  accountHacked: ["Which account was compromised?", "When did you notice the breach?", "Can you still access your email?"],
  blackmail: ["What type of content is being used?", "Have you made any payments?", "Do you know the person?"],
  identityTheft: ["What identity documents were misused?", "Have you noticed unauthorized transactions?", "Have you filed a police report?"],
  financialFraud: ["What was the amount involved?", "Which payment method was used?", "Have you contacted your bank?"],
  suspiciousMessage: ["Which platform did you receive it on?", "Did the message contain a link?", "Do you know the sender?"],
};

const HeroSection = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");

  useEffect(() => {
    if (selectedIssue) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % rotatingKeys.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [selectedIssue]);

  const currentWord = rotatingKeys[currentIndex];
  const questions = selectedIssue ? issueQuestions[selectedIssue] : [];
  const isComplete = selectedIssue && currentQ >= questions.length;

  const handleOptionClick = useCallback((key: string) => {
    setSelectedIssue(key);
    setCurrentQ(0);
    setAnswers([]);
    setCurrentAnswer("");
  }, []);

  const handleNext = () => {
    setAnswers((prev) => [...prev, currentAnswer]);
    setCurrentAnswer("");
    setCurrentQ((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentQ === 0) {
      setSelectedIssue(null);
      setAnswers([]);
      setCurrentAnswer("");
      return;
    }
    setCurrentAnswer(answers[currentQ - 1] || "");
    setAnswers((prev) => prev.slice(0, -1));
    setCurrentQ((prev) => prev - 1);
  };

  const handleSubmit = () => {
    if (isAuthenticated) navigate("/dashboard/incident-navigator");
    else navigate("/login?redirect=/dashboard/incident-navigator");
  };

  const isHindi = t("nav.features") === "विशेषताएँ";

  return (
    <section className="relative overflow-hidden pt-24 pb-16 px-4 bg-calm">
      {/* Soft decorative trust glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[480px] w-[480px] rounded-full bg-trust opacity-[0.07] blur-3xl"
      />
      <div className="container relative mx-auto max-w-3xl text-center">
        {/* Reassurance banner */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-accent-foreground shadow-soft mb-6">
          <ShieldCheck className="h-4 w-4 text-accent-foreground" />
          <span>{isHindi ? "आपकी जानकारी सुरक्षित और गोपनीय है" : "Your information is safe & confidential"}</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground leading-tight mb-4">
          Traan AI{" "}
          <span className="text-gradient-trust transition-all duration-500 inline-block">
            {t(`hero.word.${currentWord}`)}
          </span>
        </h1>
        <p className="text-muted-foreground text-base sm:text-lg mb-10 max-w-xl mx-auto leading-relaxed">
          {t(`hero.desc.${currentWord}`)}
        </p>

        <div className="surface-elevated bg-card/95 backdrop-blur-sm p-6 sm:p-8 text-left animate-soft-rise">
          {!selectedIssue ? (
            <div>
              <div className="flex items-center gap-2 mb-1">
                <HeartHandshake className="h-5 w-5 text-muted-foreground" />
                <p className="text-base font-semibold text-foreground">
                  {isHindi ? "आपके साथ क्या हुआ?" : "What happened to you?"}
                </p>
              </div>
              <p className="text-sm text-muted-foreground mb-5 pl-7">
                {isHindi
                  ? "नीचे अपनी समस्या चुनें — हम आपको सही उपकरण तक ले जाएंगे।"
                  : "Select your issue below — we'll guide you step-by-step to the right tool."}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {issueOptions.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => handleOptionClick(opt.key)}
                    className="group flex flex-col items-center gap-2 p-3.5 rounded-lg border border-border bg-card hover:border-primary/40 hover:bg-secondary hover:shadow-soft transition-all duration-200 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                     {/* ✅ IMAGE USED */}
                   <img
  src={opt.img}
  alt={opt.key}
  className="w-10 h-10 object-cover rounded-md border border-border transition-transform duration-200 group-hover:scale-110"
/>

                    <span className="text-xs font-medium text-foreground leading-tight group-hover:text-primary transition-colors">
                      {t(`hero.option.${opt.key}`)}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-5 text-center">
                {isHindi ? "चिंता न करें, हम हर कदम पर आपके साथ हैं।" : "Don't worry — we're with you every step of the way."}
              </p>
            </div>
          ) : isComplete ? (
            <div className="text-center py-6">
              <CheckCircle className="h-14 w-14 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-foreground text-xl mb-2">
                {isHindi ? "धन्यवाद! हम आपकी मदद के लिए तैयार हैं।" : "Thank you! We're ready to help you."}
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                {isHindi
                  ? "आपकी जानकारी के आधार पर हम आपको सही उपकरण तक ले जाएंगे। कोई शुल्क नहीं।"
                  : "Based on your answers, we'll guide you to the right tool. No charges, no complexity."}
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" size="sm" onClick={() => { setSelectedIssue(null); setAnswers([]); setCurrentQ(0); }}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> {isHindi ? "पुनः शुरू करें" : "Start Over"}
                </Button>
                <Button size="default" onClick={handleSubmit} className="gap-2">
                  {isHindi ? "सहायता प्राप्त करें" : "Get Help Now"} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <button onClick={handleBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                  {currentQ === 0 ? (isHindi ? "वापस जाएं" : "Back to options") : (isHindi ? "पिछला" : "Previous")}
                </button>
                <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                  {isHindi ? `चरण ${currentQ + 1} / ${questions.length}` : `Step ${currentQ + 1} of ${questions.length}`}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-secondary mb-6">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
                />
              </div>

              <div className="mb-2">
                <span className="inline-block text-xs font-medium text-primary bg-primary/10 rounded-full px-3 py-1 mb-3">
                  {t(`hero.option.${selectedIssue}`)}
                </span>
              </div>
              <label className="block text-base font-medium text-foreground mb-3">
                {questions[currentQ]}
              </label>
              <input
                type="text"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && currentAnswer.trim() && handleNext()}
                className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring mb-4"
                placeholder={isHindi ? "अपना उत्तर यहां लिखें..." : "Type your answer here..."}
                autoFocus
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {isHindi ? "आपकी जानकारी सुरक्षित है" : "Your answers are kept private"}
                </p>
                <Button size="sm" onClick={handleNext} disabled={!currentAnswer.trim()} className="gap-1">
                  {currentQ === questions.length - 1 ? (isHindi ? "पूरा करें" : "Finish") : (isHindi ? "अगला" : "Next")} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;