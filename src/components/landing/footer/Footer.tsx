import { useLanguage } from "@/context/LanguageContext";
import { Link } from "react-router-dom";
import { Shield, Mail, Twitter, Linkedin, Github } from "lucide-react";

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border bg-foreground text-background py-16 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-12">
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-6 w-6" />
              <span className="text-lg font-bold">Traan AI</span>
            </div>
            <p className="text-sm opacity-70 max-w-xs leading-relaxed mb-4">
              {t("footer.disclaimer")}
            </p>
            <div className="flex gap-3">
              <a href="#" className="opacity-60 hover:opacity-100 transition-opacity"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="opacity-60 hover:opacity-100 transition-opacity"><Linkedin className="h-5 w-5" /></a>
              <a href="#" className="opacity-60 hover:opacity-100 transition-opacity"><Github className="h-5 w-5" /></a>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">{t("footer.services")}</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li>Incident Navigator</li>
              <li>Image Risk Analyzer</li>
              <li>Email Breach Checker</li>
              <li>Website Safety</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">{t("footer.community")}</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li><Link to="/community" className="hover:opacity-100 hover:underline">{t("footer.forum")}</Link></li>
              <li>{t("footer.discord")}</li>
              <li><Link to="/blogs" className="hover:opacity-100 hover:underline">{t("nav.blog")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">{t("footer.resources")}</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li><Link to="/api-reference" className="hover:opacity-100 hover:underline">{t("footer.docs")}</Link></li>
              <li><Link to="/api-reference" className="hover:opacity-100 hover:underline">{t("footer.apiRef")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">{t("footer.legal")}</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li>{t("footer.privacyPolicy")}</li>
              <li>{t("footer.terms")}</li>
            </ul>
            <h4 className="font-semibold mb-2 mt-4 text-sm">{t("footer.helplines")}</h4>
            <ul className="space-y-1 text-sm opacity-70">
              <li>Cybercrime: 1930</li>
              <li>Women: 181</li>
              <li>Police: 112</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-background/20 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm opacity-60">&copy; {new Date().getFullYear()} Traan AI. All rights reserved.</p>
          <div className="flex items-center gap-1 text-sm opacity-60">
            <Mail className="h-4 w-4" /> support@traanai.com
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
