import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Shield, Menu, X, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import ThemeToggle from "@/components/shared/ThemeToggle";

// Safely scroll to a section by id, ignoring placeholder hrefs like "#".
const scrollToHash = (href: string) => {
  if (!href || !href.startsWith("#") || href.length < 2) return;
  const id = href.slice(1);
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

const Navbar = () => {
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const featuresItems = [
    { label: t("services.incidentNav.title"), href: "#services" },
    { label: t("services.imageRisk.title"), href: "#services" },
    { label: t("services.emailBreach.title"), href: "#services" },
    { label: t("services.websiteSafety.title"), href: "#services" },
  ];

  const resourcesItems = [
    { label: t("services.abuseReport.title"), href: "#services" },
    { label: t("services.govGuide.title"), href: "#services" },
    { label: t("footer.docs"), href: "/api-reference", external: true },
    { label: t("footer.apiRef"), href: "/api-reference", external: true },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // IntersectionObserver for active section highlighting
  useEffect(() => {
    const sectionIds = ["features", "services", "blog", "faq"];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const toggleDropdown = (key: string) => {
    setOpenDropdown(openDropdown === key ? null : key);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-6">
        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-8" ref={dropdownRef}>
          <Link to="/" className="flex items-center gap-2">
            <Shield className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold tracking-tight text-foreground">Traan AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {/* Features Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("features")}
                className={`flex items-center gap-1 text-sm font-medium transition-colors duration-200 ${
                  activeSection === "services" || activeSection === "features"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("nav.features")}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openDropdown === "features" ? "rotate-180" : ""}`} />
              </button>
              {openDropdown === "features" && (
                <div className="absolute top-full left-0 mt-2 w-56 rounded-xl border border-border bg-popover shadow-lg py-2 animate-in fade-in-0 zoom-in-95">
                  {featuresItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        setOpenDropdown(null);
                        scrollToHash(item.href);
                      }}
                      className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Resources Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("resources")}
                className={`flex items-center gap-1 text-sm font-medium transition-colors duration-200 ${
                  activeSection === "services"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("nav.resources")}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openDropdown === "resources" ? "rotate-180" : ""}`} />
              </button>
              {openDropdown === "resources" && (
                <div className="absolute top-full left-0 mt-2 w-56 rounded-xl border border-border bg-popover shadow-lg py-2 animate-in fade-in-0 zoom-in-95">
                  {resourcesItems.map((item) => {
                    // External (route) links navigate via react-router; section anchors smooth-scroll.
                    if (item.external) {
                      return (
                        <Link
                          key={item.label}
                          to={item.href}
                          onClick={() => setOpenDropdown(null)}
                          className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
                        >
                          {item.label}
                        </Link>
                      );
                    }
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          setOpenDropdown(null);
                          scrollToHash(item.href);
                        }}
                        className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Blog & Community (route links) */}
            <Link to="/blogs" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
              {t("nav.blog")}
            </Link>
            <Link to="/community" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
              {t("nav.community")}
            </Link>
          </nav>
        </div>

        {/* Right: Language Toggle + Login */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <div className="flex items-center border border-border rounded-full overflow-hidden text-sm">
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1.5 transition-colors duration-200 ${lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("hi")}
              className={`px-3 py-1.5 transition-colors duration-200 ${lang === "hi" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              हिंदी
            </button>
          </div>
          <Button onClick={() => navigate("/login")} variant="outline" size="sm" className="rounded-full px-5 hover:bg-accent transition-colors duration-200">
            Login
          </Button>
          <Button onClick={() => navigate("/register")} size="sm" className="rounded-full px-5">
            {t("nav.getStarted")}
          </Button>
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-6 py-4 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider">{t("nav.features")}</p>
            {featuresItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors pl-2"
                onClick={(e) => { e.preventDefault(); setMobileOpen(false); scrollToHash(item.href); }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider">{t("nav.resources")}</p>
            {resourcesItems.map((item) => (
              item.external ? (
                <Link key={item.label} to={item.href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors pl-2" onClick={() => setMobileOpen(false)}>
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors pl-2"
                  onClick={(e) => { e.preventDefault(); setMobileOpen(false); scrollToHash(item.href); }}
                >
                  {item.label}
                </a>
              )
            ))}
          </div>
          <Link to="/blogs" className="block text-sm text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(false)}>{t("nav.blog")}</Link>
          <Link to="/community" className="block text-sm text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(false)}>{t("nav.community")}</Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setLang("en")} className={`text-sm px-3 py-1 rounded-full transition-colors ${lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>EN</button>
            <button onClick={() => setLang("hi")} className={`text-sm px-3 py-1 rounded-full transition-colors ${lang === "hi" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>हिंदी</button>
          </div>
          <div className="flex flex-col gap-2">
            <Button onClick={() => { navigate("/login"); setMobileOpen(false); }} variant="outline" size="sm" className="w-full rounded-full">Login</Button>
            <Button onClick={() => { navigate("/register"); setMobileOpen(false); }} size="sm" className="w-full rounded-full">{t("nav.getStarted")}</Button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
