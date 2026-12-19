import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../content/Auth.content.jsx";
import ClassicLoader from "./Animation.jsx";

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="full-page-loader" role="status" aria-label="Checking authentication">
        <ClassicLoader size={44} />
      </div>
    );
  }
  if (user) {
    if (user.role === "vendor")
      return <Navigate to="/vendor/dashboard" replace />;
    if (user.role === "rider")
      return <Navigate to="/rider/dashboard" replace />;
    if (user.role === "admin")
      return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
