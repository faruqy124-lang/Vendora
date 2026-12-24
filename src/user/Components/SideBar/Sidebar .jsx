import "./Sidebar.css";
import {
  FaBox,
  FaChartLine,
  FaCog,
  FaHeart,
  FaHome,
  FaReceipt,
  FaShoppingCart,
  FaSignOutAlt,
  FaTruck,
  FaUser,
  FaWallet,
  FaClipboardList,
  FaWarehouse,
  FaChartBar,
  FaStar,
  FaStore,
  FaBell,
  FaHeadset,
  FaMapMarkedAlt,
  FaHistory,
  FaMotorcycle,
  FaUsers,
} from "react-icons/fa";

import logo from "../../../assets/logo.png";
// 👇 1. Import useLocation
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../../content/Auth.content";

const Sidebar = ({ role }) => {
  const [isLoading, setisLoading] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  // 👇 2. Initialize location
  const location = useLocation();

  const sidebarConfig = {
    admin: [
      { name: "Overview", path: "/admin/dashboard", icon: <FaChartLine /> },
      // { name: "Users", path: "/admin/users", icon: <FaUsers /> },
      { name: "Vendors", path: "/admin/vendors", icon: <FaStore /> },
      // { name: "Riders", path: "/admin/riders", icon: <FaMotorcycle /> },
      { name: "Orders", path: "/admin/orders", icon: <FaClipboardList /> },
      { name: "Products", path: "/admin/products", icon: <FaBox /> },
      { name: "Payouts", path: "/admin/payouts", icon: <FaWallet /> },
      { name: "Reports", path: "/admin/reports", icon: <FaChartBar /> },
      // { name: "Support", path: "/admin/support", icon: <FaHeadset /> },
      { name: "Settings", path: "/admin/settings", icon: <FaCog /> },
    ],
    user: [
      { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
      { name: "Cart", path: "/cart", icon: <FaShoppingCart /> },
      { name: "Orders", path: "/orders", icon: <FaReceipt /> },
      { name: "Wishlist", path: "/wishlist", icon: <FaHeart /> },
      { name: "Settings", path: "/settings", icon: <FaCog /> },
      { name: "Profile", path: "/profile", icon: <FaUser /> },
    ],
    vendor: [
      { name: "Overview", path: "/vendor/dashboard", icon: <FaChartLine /> },
      { name: "Products", path: "/vendor/products", icon: <FaBox /> },
      { name: "Orders", path: "/vendor/orders", icon: <FaClipboardList /> },
      { name: "Inventory", path: "/vendor/inventory", icon: <FaWarehouse /> },
      // { name: "Payouts", path: "/vendor/payouts", icon: <FaWallet /> },
      { name: "Analytics", path: "/vendor/analytics", icon: <FaChartBar /> },
      // {
      //   name: "Notifications",
      //   path: "/vendor/notifications",
      //   icon: <FaBell />,
      // },
      // { name: "Support", path: "/vendor/support", icon: <FaHeadset /> },
      { name: "Settings", path: "/vendor/settings", icon: <FaCog /> },
    ],
    rider: [
      { name: "Deliveries", path: "/rider/dashboard", icon: <FaTruck /> },
      { name: "Available Jobs", path: "/rider/jobs", icon: <FaMapMarkedAlt /> },
      { name: "History", path: "/rider/history", icon: <FaHistory /> },
      { name: "Earnings", path: "/rider/earnings", icon: <FaWallet /> },
      {
        name: "Vehicle & Docs",
        path: "/rider/vehicle",
        icon: <FaMotorcycle />,
      },
      { name: "Ratings", path: "/rider/ratings", icon: <FaStar /> },
      { name: "Support", path: "/rider/support", icon: <FaHeadset /> },
      { name: "Profile", path: "/rider/profile", icon: <FaUser /> },
    ],
  };

  const activeLinks = sidebarConfig[role] || sidebarConfig.user;

  const handelLogout = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setisLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await logout();

      // 2. Clear local storage
      localStorage.removeItem("user");

      // 3. Go to login
      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: { message: "Logged out successfully" },
        });
      });
    } catch (error) {
      console.log(error);
    } finally {
      setisLoading(false);
    }
  };

  return (
    <aside className="sidebar" id="sidebar">
      {/* 👇 3. REMOVED the outer <nav> */}

      <div className="brand-logo-dash">
        <div className="logo-dash">
          <img src={logo} alt="Vendora Logo" className="logo" />
        </div>
        <div className="brand-text">
          VEND<span>ORA</span>
        </div>
      </div>

      {/* 👇 4. Cleaned up the nav list */}
      <nav className="nav-list">
        {activeLinks.map((link, index) => {
          const isActive =
            location.pathname === link.path ||
            (link.path !== "/" && location.pathname.startsWith(`${link.path}/`));

          return (
            <Link
              key={index}
              to={link.path}
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              {link.icon}
              {link.name}
            </Link>
          );
        })}

        <button
          disabled={isLoading}
          className={`nav-item logOut ${isLoading ? "logging-out" : ""}`}
          onClick={handelLogout}
        >
          {isLoading ? (
            <>
              <span className="spinner"></span>
              Logging out...
            </>
          ) : (
            <>
              <FaSignOutAlt /> Logout
            </>
          )}
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;
