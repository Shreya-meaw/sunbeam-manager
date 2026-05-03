import { useEffect } from "react";
import { useAuth } from "./AuthContext";

/**
 * Startup runtime check. Renders nothing.
 * Mounted inside <AuthProvider> to verify the provider is correctly
 * wrapping the app's routes. Logs a clear console error if the context
 * is missing (which would indicate a misconfigured provider tree).
 */
const AuthProviderCheck = () => {
  const ctx = useAuth();

  useEffect(() => {
    if (!ctx || typeof ctx.login !== "function") {
      console.error(
        "[AuthContext] Startup check FAILED: <AuthProvider> is not wrapping " +
          "the app correctly. Verify App.tsx places <AuthProvider> above " +
          "<BrowserRouter> and all <Routes>."
      );
    } else if (import.meta.env.DEV) {
      console.info(
        "[AuthContext] Startup check OK — AuthProvider is active (authenticated =",
        ctx.isAuthenticated,
        ")."
      );
    }
  }, [ctx]);

  return null;
};

export default AuthProviderCheck;
