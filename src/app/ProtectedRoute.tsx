import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    if (import.meta.env.DEV) {
      console.warn(
        `[ProtectedRoute] Blocked access to "${location.pathname}" — user is not authenticated. Redirecting to /login.`
      );
    }
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
