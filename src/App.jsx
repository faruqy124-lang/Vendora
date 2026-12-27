import "./App.css";
import "./user/dashboard/dashboard.css";
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import LandingHTML from "./body/LandingHTML.jsx";
import NotFound from "./pages/NotFound.jsx";
import RoleRoute from "./components/RoleRoute.jsx";
import PublicOnlyRoute from "./components/PublicOnlyRoute.jsx";

const Login = lazy(() => import("./auth/Login.jsx"));
const Signin = lazy(() => import("./auth/Signin.jsx"));
const Dashboard = lazy(() => import("./user/Pages/Dashboard/Dashboard.jsx"));
const DashboardHome = lazy(() =>
  import("./user/Pages/Dashboard/Dashboard.jsx").then((module) => ({ default: module.DashboardHome })),
);
const ProductPage = lazy(() => import("./user/Components/Preview/ProductPage.jsx"));
const Cart = lazy(() => import("./user/Pages/cart/Cart.jsx").then((module) => ({ default: module.Cart })));
const Order = lazy(() => import("./user/Pages/orders/Order.jsx").then((module) => ({ default: module.Order })));
const Wishlist = lazy(() => import("./user/Pages/wishlist/Wishlist.jsx"));
const Profile = lazy(() => import("./user/Pages/profile/Profile.jsx"));
const VendoraDashboard = lazy(() => import("./vendor/Pages/venDashboard/VendoraDashboard.jsx"));
const UploadProduct = lazy(() => import("./vendor/Pages/venProduct/Product.jsx"));
const Inventory = lazy(() => import("./vendor/Pages/Inventory/Inventory.jsx"));
const Ordervend = lazy(() => import("./vendor/ordersid/Order.jsx").then((module) => ({ default: module.Ordervend })));
const AnalyticsPage = lazy(() => import("./vendor/Analytics/Analytics.jsx").then((module) => ({ default: module.AnalyticsPage })));
const DashboardRider = lazy(() => import("./Riders/pages/DashboardRider.jsx").then((module) => ({ default: module.DashboardRider })));
const AdminDashboard = lazy(() => import("./Admin/pages/AdminDashboard.jsx"));
const AdminLayout = lazy(() => import("./Admin/layout/AdminLayout.jsx"));
const AdminVendors = lazy(() => import("./Admin/pages/Vendors/AdminVendors.jsx"));
const AdminOrders = lazy(() => import("./Admin/pages/Orders/AdminOrders.jsx"));
const AdminProducts = lazy(() => import("./Admin/pages/Products/AdminProducts.jsx"));
const AdminReports = lazy(() => import("./Admin/pages/AdminReports.jsx"));

function App() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading page...</div>}>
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
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<DashboardHome />} />
          <Route path="product-preview/:id" element={<ProductPage />} />
        </Route>
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Order />} />
        <Route path="/wishlist" element={<Wishlist />}/>
        <Route path="/profile" element={<Dashboard />}>
          <Route index element={<Profile />} />
        </Route>
         <Route path="/settings" element={<Dashboard />}>
          <Route index element={<Profile />} />
        </Route>
      </Route>

      {/* vendor only */}
      <Route element={<RoleRoute allowedRoles={["vendor"]} />}>
        <Route path="/vendor/dashboard" element={<VendoraDashboard />} />
        <Route path="/vendor/products" element={<UploadProduct />} />
        <Route path="/vendor/inventory" element={<Inventory />} />
        <Route path="/vendor/orders" element={<Ordervend />} />
        <Route path="/vendor/analytics" element={<AnalyticsPage />} />
        <Route path="/vendor/Settings" element={<Dashboard />}>
          <Route index element={<Profile />} />
        </Route>
      </Route>
      {/* rider only */}
      <Route element={<RoleRoute allowedRoles={["rider"]} />}>
        <Route path="/rider/dashboard" element={<DashboardRider />} />
      </Route>

      {/* rider only */}
      <Route element={<RoleRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="vendors" element={<AdminVendors />} />
          <Route path="vendors/:vendorId" element={<AdminVendors />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<Profile />} />
        </Route>
      </Route>
      {/* 404 */}
      <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;
