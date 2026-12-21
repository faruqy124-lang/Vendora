import { useState } from "react";
import { Link } from "react-router-dom";
import { FaGreaterThan, FaLessThan } from "react-icons/fa";
import { ArrowRight, Truck } from "lucide-react";
import { updateOrderStatus } from "../../Hooks/Order.hook";
import { useToast } from "../../components/ToastNotifications";
// import { updateOrderStatus } from "../../../Hooks/Order.hook"; // adjust the path

const PAGE_SIZE = 5;

const naira = (n) =>
  `₦${Number(n || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

// [status badge class, dot class, label]
const STATUS_UI = {
  processing: ["vd-status-pending", "vd-dot-orange", "Pending"],
  shipped: ["vd-status-shipped", "vd-dot-blue", "Shipped"],
  out_for_delivery: ["vd-status-shipped", "vd-dot-blue", "Out for delivery"],
  delivered: ["vd-status-delivered", "vd-dot-green", "Delivered"],
  cancelled: ["vd-status-pending", "vd-dot-orange", "Cancelled"],
};

const AVATAR_CLASSES = [
  "vd-avatar-blue",
  "vd-avatar-purple",
  "vd-avatar-teal",
  "vd-avatar-green",
  "vd-avatar-gray",
];

// The backend only returns this vendor's items, so this is their earnings
const orderEarnings = (order) =>
  order.items.reduce((s, i) => s + (i.itemStatus === "cancelled" ? 0 : i.price * i.quantity), 0);

const customerName = (order) =>
  order.customer?.name || order.customer?.email || "Customer";

const initials = (name) =>
  name
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// Props come from the dashboard, so the orders are fetched only once:
//   orders, loading, replaceOrder  <- from useOrders(getVendorOrders)
export const OrdersVendor = ({
  orders = [],
  loading = false,
  replaceOrder,
  viewAllTo = "/vendor/orders", // change to your vendor orders route
}) => {
  const showToast = useToast();
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages); // stays valid if the list shrinks
  const pageOrders = orders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleShip = async (order) => {
    setBusyId(order._id);
    try {
      const updated = await updateOrderStatus(order._id, "shipped");
      // Keep only this vendor's items, as the list endpoint does
      const mine = new Set(order.items.map((i) => String(i._id)));
      replaceOrder?.({
        ...order,
        status: updated.status,
        statusHistory: updated.statusHistory,
        items: updated.items.filter((i) => mine.has(String(i._id))),
      });
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    
    <div className="vd-card vd-table-card">
      <div className="vd-table-header">
        <div>
          <span className="vd-headline-md">Recent orders</span>
          <p className="vd-body-sm vd-text-muted vd-mt-xs">
            Paid orders containing your products
          </p>
        </div>
       
      </div>

      <div className="vd-table-container">
        <table className="vd-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Product</th>
              <th className="vd-text-right">Amount</th>
              <th>Status</th>
              <th className="vd-text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading orders...</td>
              </tr>
            ) : pageOrders.length === 0 ? (
              <tr>
                <td colSpan={6}>No orders yet.</td>
              </tr>
            ) : (
              pageOrders.map((order, idx) => {
                const name = customerName(order);
                const [badge, dot, label] =
                  STATUS_UI[order.status] || STATUS_UI.processing;
                return (
                  <tr key={order._id}>
                    <td className="vd-order-id">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>
                    <td>
                      <div className="vd-customer-cell">
                        <div
                          className={`vd-avatar ${AVATAR_CLASSES[idx % AVATAR_CLASSES.length]}`}
                        >
                          {initials(name)}
                        </div>
                        <span className="vd-font-medium">{name}</span>
                      </div>
                    </td>
                    <td className="vd-text-muted">
                      {order.items.map((item) => (
                        <div key={item._id}>
                          <div>{item.name || "Product"}</div>
                          <small>SKU: {item.sku || item.product?.sku || "N/A"}</small>
                          {item.itemStatus === "cancelled" && (
                            <small className="vd-refund-note">
                              Cancelled: {item.cancellationReason || "Product unavailable"} · Refund {item.refundStatus || "pending"}
                            </small>
                          )}
                        </div>
                      ))}
                    </td>
                    <td className="vd-text-right vd-font-medium">
                      {naira(orderEarnings(order))}
                    </td>
                    <td>
                      <span className={`vd-status-badge ${badge}`}>
                        <span className={`vd-dot ${dot}`}></span>
                        {label}
                      </span>
                    </td>
                    <td className="vd-text-right">
                      {order.status === "processing" && order.items.some((item) => item.itemStatus !== "cancelled") ? (
                        <button
                          className="vd-btn-ship"
                          disabled={busyId === order._id}
                          onClick={() => handleShip(order)}
                        >
                          <Truck size={14} />
                          {busyId === order._id ? "..." : "Ship"}
                        </button>
                      ) : (
                        <Link className="vd-link-text" to={viewAllTo}>
                          View
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="vd-table-footer">
        <span className="vd-mono-sm">
          Showing {pageOrders.length} of {orders.length} orders
        </span>
        <div className="vd-pagination">
          <button
            className="vd-page-btn"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <FaLessThan size={12} />
          </button>
          <span className="vd-page-current">{currentPage}</span>
          <button
            className="vd-page-btn"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            <FaGreaterThan size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrdersVendor;
