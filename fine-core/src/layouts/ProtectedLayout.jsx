import { Navigate, Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import { PageLoader, Alert, Button } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useFetch } from "../hooks/useFetch";
import { getMyProfile } from "../services/customerService";
import { getStatus } from "../utils/errors";
import { ROLES } from "../utils/constants";

/**
 * Guards private pages:
 *  - must be logged in
 *  - optional `roles` whitelist
 *  - customers must have created their profile (customer-service) before using the app
 */
const ProtectedLayout = ({ roles }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const needsProfile = isAuthenticated && user.role !== ROLES.ADMIN;

  const { data, error, loading, reload } = useFetch(
    () => (needsProfile ? getMyProfile() : Promise.resolve(null)),
    [needsProfile, user?.id],
  );

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === ROLES.ADMIN ? "/admin/customers" : "/dashboard"} replace />;
  }
  if (loading) return <PageLoader label="Loading your account…" />;

  // customer-service answers 404 (or 500 – no exception handler yet) when no profile exists.
  const status = getStatus(error);
  const profileMissing = needsProfile && !!error && (status === 404 || status === 500);

  if (needsProfile && error && !profileMissing) {
    return (
      <div className="mx-auto mt-16 max-w-md space-y-4 px-4">
        <Alert>Could not load your profile ({error.response ? `HTTP ${status}` : "network error"}).</Alert>
        <Button onClick={reload}>Retry</Button>
      </div>
    );
  }

  if (profileMissing && location.pathname !== "/profile") {
    return <Navigate to="/profile" replace state={{ firstTime: true }} />;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet context={{ profile: profileMissing ? null : data, reloadProfile: reload }} />
      </main>
    </div>
  );
};

export default ProtectedLayout;
