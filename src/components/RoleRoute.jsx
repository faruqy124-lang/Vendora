import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../content/Auth.content.jsx";
import ClassicLoader from "../components/Animation.jsx"; // adjust path

export default function RoleRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="full-page-loader">
        <ClassicLoader size={44} />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
