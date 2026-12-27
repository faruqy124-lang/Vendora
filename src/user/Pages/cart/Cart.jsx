import Header from "../../Components/Header/Header";
import Sidebar from "../../Components/SideBar/Sidebar ";
import { useAuth } from "../../../content/Auth.content";
import "./Cart.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { LucideTrash2, MoveRight } from "lucide-react";
import { useCart } from "../../../Hooks/Cart.setting";
import ClassicLoader from "../../../components/Animation";
import { useToast } from "../../../components/ToastNotifications";
import CheckoutButton from "../../../Hooks/PayStackButton";

export const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const { cartItems, isloading, subtotal, updateQuantity, removeItem } =
    useCart();
  const hasItems = cartItems.length > 0;

  const handleRemoveItem = async (productId) => {
    const result = await removeItem(productId);
    if (!result?.ok) {
      showToast(
        result?.message || "Unable to remove item. Please try again.",
        "error",
      );
    }
  };

  const changeQuantity = (item, delta) => {
    const next = item.quantity + delta;
    if (next < 1) return; // don't go below 1
    if (next > item.product.stock) return; // don't exceed stock
    updateQuantity(item.product._id, next);
  };

  const totalPrice = hasItems ? subtotal + 500 + 500 : 0;

  return (
    <>
      <Header />
      <Sidebar role={user?.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            <div className="page-header"></div>
            <div className="cart-title-row">
              <h1>
                Your cart <span className="badge">{cartItems.length}</span>
              </h1>
            </div>
            <div className="layout-grid">
              <div className="left-col">
                <div className="cart-list">
                  {isloading ? (
                    <div className="">
                      <ClassicLoader size={30} />
                    </div>
                  ) : cartItems.length === 0 ? (
                    <p>Your cart is empty.</p>
                  ) : (
                    <div>
                      {cartItems.map((item) => {
                        const stock = Number(item.product?.stock || 0);
                        const stockLabel = stock <= 0
                          ? "Out of Stock"
                          : stock <= 5
                            ? `Only ${stock} left`
                            : "In Stock";
                        const stockClass = stock <= 0
                          ? "out-of-stock"
                          : stock <= 5
                            ? "low-stock"
                            : "in-stock";
                        return (
                        <div className="cart-item" key={item.product._id}>
                          <div className="item-img">
                            <img
                              src={item.product?.images?.[0]?.url}
                              alt={item.product?.name}
                            />
                          </div>

                          <div className="item-details">
                            <h3>{item.product.name}</h3>
                            <p>
                              <i
                                className="ph ph-storefront"
                                style={{ textTransform: "capitalize" }}
                              >
                                {item.product?.vendor?.businessName}
                              </i>{" "}
                              {}
                              &bull; <span className={`cart-stock-status ${stockClass}`}>{stockLabel}</span>
                            </p>
                          </div>

                          <div className="item-price">
                            ₦
                            {Number(item.product.price || 0).toLocaleString(
                              "en-NG",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}
                          </div>

                          <div className="item-qty">
                            <button
                              onClick={() => changeQuantity(item, -1)}
                              disabled={item.quantity <= 1}
                            >
                              -
                            </button>

                            <input type="text" value={item.quantity} readOnly />

                            <button
                              onClick={() => changeQuantity(item, 1)}
                              disabled={item.quantity >= item.product.stock}
                            >
                              +
                            </button>
                          </div>

                          <button
                            className="delete-btn"
                            onClick={() => handleRemoveItem(item.product._id)}
                          >
                            <i className="ph ph-trash">{<LucideTrash2 />}</i>
                          </button>
                        </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="cart-actions">
                  <Link to="/dashboard" className="continue-link">
                    Continue shopping {<MoveRight />}
                  </Link>
                </div>
              </div>

              <div className="right-col">
                <div className="card summary-card">
                  <div className="card-header">
                    <h2>Order summary</h2>
                    <i className="ph ph-receipt"></i>
                  </div>

                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>₦{subtotal.toFixed(2)}</span>
                  </div>
                  {hasItems && (
                    <>
                      <div className="summary-row">
                        <span>
                          Shipping <i className="ph ph-info"></i>
                        </span>
                        <span>₦500.00</span>
                      </div>
                      <div className="summary-row">
                        <span>Tax</span>
                        <span>₦500.00</span>
                      </div>
                    </>
                  )}

                  <hr className="divider" />

                  <div className="total-row">
                    <div className="total-label">
                      <span>Total</span>
                      <p>{hasItems ? "Including tax & import fees" : "Add items to see your total"}</p>
                    </div>
                    <div className="total-amount">
                      ₦
                      {Number(totalPrice || 0).toLocaleString("en-NG", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>

                  <CheckoutButton
                    email={user?.email}
                    disabled={isloading || !hasItems}
                    onProcessing={() => setIsProcessingPayment(true)}
                    onSuccess={() => navigate("/orders")}
                    onClose={() => setIsProcessingPayment(false)}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>
      </section>
      {isProcessingPayment && (
        <div className="processing-overlay" role="status" aria-live="polite" aria-atomic="true">
          <span className="processing-overlay__spinner" aria-hidden="true" />
          <h2>Confirming your payment</h2>
          <p>Please wait while we securely verify your order.</p>
        </div>
      )}
    </>
  );
};
