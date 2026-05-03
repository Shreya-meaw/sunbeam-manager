import { useEffect } from "react";
import { useLanguage } from "./LanguageContext";

/**
 * Startup runtime check. Renders nothing.
 * Mounted inside <LanguageProvider> to verify the provider is correctly
 * wrapping the app's routes. Logs a clear console error if the context
 * is missing (which would indicate a misconfigured provider tree).
 */
const LanguageProviderCheck = () => {
  const ctx = useLanguage();

  useEffect(() => {
    if (!ctx || typeof ctx.t !== "function") {
      console.error(
        "[LanguageContext] Startup check FAILED: <LanguageProvider> is not " +
          "wrapping the app correctly. Verify App.tsx places <LanguageProvider> " +
          "above <BrowserRouter> and all <Routes>."
      );
    } else if (import.meta.env.DEV) {
      console.info(
        "[LanguageContext] Startup check OK — LanguageProvider is active (lang =",
        ctx.lang,
        ")."
      );
    }
  }, [ctx]);

  return null;
};

export default LanguageProviderCheck;
