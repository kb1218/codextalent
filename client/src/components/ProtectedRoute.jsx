import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDefaultPath } from "../data/appConfig";

export default function ProtectedRoute({ roles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="card-surface w-full max-w-md p-6 text-center">
          <p className="section-kicker">Loading</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">Preparing workspace</h1>
          <p className="mt-2 text-sm text-slate-500">Please wait while we verify your access.</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={getDefaultPath(user.role)} replace />;
  }

  return <Outlet />;
}
