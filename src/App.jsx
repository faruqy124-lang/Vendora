import "./App.css";
import { Routes, Route } from "react-router";
import LandingHTML from "./body/LandingHTML.jsx";
import Login from "./auth/Login.jsx";
import Signin from "./auth/Signin.jsx";
import NotFound from "./pages/NotFound.jsx";
import Dashboard from "./user/Pages/Dashboard/Dashboard.jsx";
import VendoraDashboard from "./vendor/Pages/venDashboard/VendoraDashboard.jsx";
import RoleRoute from "./components/RoleRoute.jsx";
import PublicOnlyRoute from "./components/PublicOnlyRoute.jsx";
import { DashboardRider } from "./Riders/pages/DashboardRider.jsx";
import AdminDashboard from "./Admin/pages/AdminDashboard.jsx";
import UploadProduct from "./vendor/Pages/venProduct/Product.jsx";
import Inventory from "./vendor/Pages/Inventory/Inventory.jsx";

function App() {
  return (
    <Routes>
      {/* public */}
      <Route index element={<LandingHTML />} />

      {/* logged-out only — bounces authenticated users to their dashboard */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signin />} />
      </Route>

      {/* user only */}
      <Route element={<RoleRoute allowedRoles={["user"]} />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      {/* vendor only */}
      <Route element={<RoleRoute allowedRoles={["vendor"]} />}>
        <Route path="/vendor/dashboard" element={<VendoraDashboard />} />
        <Route path="/vendor/products" element={<UploadProduct />} />
        <Route path="/vendor/inventory" element={<Inventory />} />
      </Route>
      {/* rider only */}
      <Route element={<RoleRoute allowedRoles={["rider"]} />}>
        <Route path="/rider/dashboard" element={<DashboardRider />} />
      </Route>

      {/* rider only */}
      <Route element={<RoleRoute allowedRoles={["admin"]} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>
      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
