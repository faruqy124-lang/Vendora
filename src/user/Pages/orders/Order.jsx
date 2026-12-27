import { useEffect, useState } from "react";
import Header from "../../Components/Header/Header";
import Sidebar from "../../Components/SideBar/Sidebar ";
import { useAuth } from "../../../content/Auth.content";
import "./Order.css";
import { Link, useLocation } from "react-router-dom";
import { MoveRight, PackageCheck, ShoppingBag } from "lucide-react";

import { useOrders } from "../../../Hooks/UseOrder";
import { cancelMyOrder, getMyOrders, getMyRefunds } from "../../../Hooks/Order.hook";
import ClassicLoader from "../../../components/Animation";
import { useToast } from "../../../components/ToastNotifications";

const STATUS_LABELS = {
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const BADGE_CLASS = {
  processing: "badge-blue",
  shipped: "badge-blue",
  out_for_delivery: "badge-blue",
  delivered: "badge-green",
  cancelled: "badge-red",
};

// Which step of Paid -> Processing -> Dispatched -> Delivered the order is on.
// "processing" means paid but the vendor has not accepted it yet.
// Once the vendor accepts, the status becomes "shipped" and it jumps to Dispatched.
const STAGE = {
  processing: 1,
  shipped: 2,
  out_for_delivery: 2,
  delivered: 4, // past the last step, so every step shows as completed
  cancelled: 0,
};

const STEPS = ["Paid", "Processing", "Dispatched", "Delivered"];

const naira = (n) =>
  `₦${Number(n || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const Order = () => {
  const { user } = useAuth();
  const showToast = useToast();
  const location = useLocation();
  const { orders, loading, error, syncOrders } = useOrders(getMyOrders);
  const [refundSummary, setRefundSummary] = useState(null);

  useEffect(() => {
    let active = true;
    getMyRefunds()
      .then((result) => { if (active) setRefundSummary(result); })
      .catch(() => { if (active) setRefundSummary({ refunds: [], totalRefundedInKobo: 0 }); });
    return () => { active = false; };
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await cancelMyOrder(id);
      await syncOrders();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <>
      <Header />
      <Sidebar role={user?.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            {refundSummary && (refundSummary.refunds?.length ?? 0) > 0 && (
              <section className="refund-summary" aria-label="Refund summary">
                <div className="refund-summary-total">
                  <span className="refund-summary-label">Total refunded</span>
                  <strong>{naira(refundSummary.totalRefundedInKobo / 100)}</strong>
                </div>
                <div className="refund-summary-history">
                  <h2>Refund history</h2>
                  {refundSummary.refunds.map((refund) => (
                    <div className="refund-history-row" key={refund._id}>
                      <div>
                        <strong>{refund.productSnapshot?.name || "Order item"}</strong>
                        <span>Order #{String(refund.order).slice(-6).toUpperCase()}</span>
                      </div>
                      <div className="refund-history-status">
                        <span>{refund.status === "processed" ? "Refunded" : refund.status === "failed" ? "Failed" : "Processing"}</span>
                        <strong>{naira(refund.amountInKobo / 100)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {location.state?.justPaid && (
              <div className="badge badge-green">
                Payment successful. Your order is being processed.
              </div>
            )}

            {loading ? (
              <div className="orders-loading-state" role="status" aria-label="Loading orders">
                <ClassicLoader size={30} />
              </div>
            ) : error ? (
              <div className="customer-orders-error" role="alert">
                <span className="customer-orders-error__icon" aria-hidden="true">!</span>
                <div>
                  <strong>We couldn’t load your orders</strong>
                  <p>{error}</p>
                </div>
              </div>
            ) : orders.length === 0 ? (
              <section className="customer-orders-empty" aria-labelledby="customer-orders-empty-title">
                <div className="customer-orders-empty__art" aria-hidden="true">
                  <span className="customer-orders-empty__orbit customer-orders-empty__orbit--outer" />
                  <span className="customer-orders-empty__orbit customer-orders-empty__orbit--inner" />
                  <span className="customer-orders-empty__bag">
                    <ShoppingBag size={38} strokeWidth={1.6} />
                  </span>
                  <span className="customer-orders-empty__package">
                    <PackageCheck size={19} strokeWidth={1.8} />
                  </span>
                </div>
                <span className="customer-orders-empty__eyebrow">A LITTLE ROOM FOR SOMETHING GOOD</span>
                <h1 id="customer-orders-empty-title">No Orders Yet</h1>
                <p>
                  Your next great find is waiting. Once you place an order, its
                  details and delivery updates will appear here.
                </p>
                <Link to="/dashboard" className="customer-orders-empty__link">
                  Start shopping <MoveRight size={17} aria-hidden="true" />
                </Link>
              </section>
            ) : (
              orders.map((order) => {
                const stage = STAGE[order.status] ?? 0;
                const cancelled = order.status === "cancelled";
                const fillPercent = (Math.min(stage, 3) / 3) * 100;

                return (
                  <div key={order._id} className="order-card">
                    <div className="order-header">
                      <div className="order-header-left">
                        <span className="order-id">
                          #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <div className="vendor-info">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-NG",
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </div>
                      </div>
                      <div className="order-header-right">
                        <span
                          className={`badge ${BADGE_CLASS[order.status] || "badge-blue"}`}
                        >
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </div>
                    </div>

                    {/* One row per product in the order */}
                    {order.items.map((item, idx) => (
                      <div className="order-body" key={`${order._id}-${idx}`}>
                        <div className="product-info">
                          <div className="product-img-wrapper">
                            <img src={item.image} alt={item.name} />
                          </div>
                          <div>
                            <h4 className="product-title">{item.name}</h4>
                            <p className="product-meta">
                              <span className="qty">Qty: {item.quantity}</span>
                            </p>
                            {item.itemStatus === "cancelled" && item.cancellationReason === "Product deleted by vendor" && (
                              <p className={`refund-item-notice refund-${item.refundStatus || "pending"}`}>
                                {item.refundStatus === "processed"
                                  ? "This product was deleted by the vendor. Your money has been refunded."
                                  : item.refundStatus === "failed"
                                    ? "This product was deleted by the vendor. Refund could not be completed. Please contact support."
                                    : "This product was deleted by the vendor. A refund has been initiated for this item."}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="price-info">
                          <div className="price">
                            {naira(item.price * item.quantity)}
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="order-body">
                      <div className="product-info">
                        <p className="product-meta">
                          Shipping {naira(order.shipping)} &bull; Tax{" "}
                          {naira(order.tax)}
                        </p>
                      </div>
                      <div className="price-info">
                        <div className="price">{naira(order.total)}</div>
                        <div className="price-sub">Total paid</div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    {!cancelled && (
                      <div className="progress-container">
                        <div className="progress-track"></div>
                        <div
                          className="progress-fill"
                          style={{ width: `${fillPercent}%` }}
                        ></div>

                        {STEPS.map((label, i) => {
                          const state =
                            i < stage
                              ? "completed"
                              : i === stage
                                ? "current"
                                : "pending";
                          return (
                            <div className="progress-step" key={label}>
                              <div className={`step-icon step-${state}`}>
                                {state === "completed" ? (
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                  </svg>
                                ) : state === "current" ? (
                                  <div className="step-dot"></div>
                                ) : null}
                              </div>
                              <span
                                className={`step-label ${state === "completed" ? "active" : state === "current" ? "current" : ""}`}
                              >
                                {label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {order.status === "processing" && (
                      <div className="order-actions">
                        <button
                          className="btn-secondary"
                          onClick={() => handleCancel(order._id)}
                        >
                          Cancel order
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </main>
      </section>
    </>
  );
};
