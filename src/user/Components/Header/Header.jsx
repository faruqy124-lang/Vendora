import { FaHeart, FaSearch, FaShoppingCart } from "react-icons/fa";
import "./HeaderUser.css";
import logo from "../../../assets/logo2.png";
import { useAuth } from "../../../content/Auth.content";
import { useCart } from "../../../Hooks/Cart.setting";

const Header = () => {
  const { user } = useAuth();
  const { cartItems = [], addToCart } = useCart() || {};
  // Don't redirect here. Don't read localStorage.
  // Parent routes already guarantee user exists.
  if (!user) return null; // render nothing; RoleRoute will handle redirect

  const displayName = user.firstName || "Guest";
  const initials = user.firstName ? user.firstName[0].toUpperCase() : "G";
  const displayEmail = user.email || "—";
  const role = user.role || "user";
  console.log("Cart Items in Header:", cartItems.length); // Log cart items for debugging
  return (
    <header className="header-dashboard">
      <div className="nav-container-set">
        <div className="header-search">
          <div className="logoDash">
            <img src={logo} alt="Vendora Logo" className="logo" />
          </div>
          {role !== "user"}
          <div className="input-setting">
            <FaSearch className="icon-search" />
            <input
              className="header-dashboard-input"
              type="text"
              id="searchInput"
              placeholder="Search products, brands and categories in Nigeria..."
              aria-label="Search products"
            />
          </div>
        </div>

        <div className="header-actions">
          <button className="cart-btn" aria-label="View Wishlist">
            <FaHeart className="icon" />
            <span className="cart-count">0</span>
          </button>
          <button className="cart-btn" aria-label="View Cart">
            <FaShoppingCart className="icon" />
            <span className="cart-count">{cartItems.length}</span>
          </button>
          <div className="user-profile">
            <div className="user-info">
              <span className="user-initials ">{initials}</span>
              <div className="user-details">
                <span className="user-name">{displayName}</span>
                <span className="user-email">{displayEmail}</span>
                {role && role !== "user" && role !== "vendor" && (
                  <span className="user-email">{role}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
