import { Fragment, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Search, X } from "lucide-react";
import { getAdminOrderDirectory } from "../../../Hooks/Order.hook";
import "./AdminOrders.css";

const PAGE_SIZE = 20;

const ORDER_STATUSES = [
  ["pending_payment", "Pending payment"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["out_for_delivery", "Out for delivery"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
];

const PAYMENT_LABELS = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
};

const labelForStatus = (status) =>
  ORDER_STATUSES.find(([value]) => value === status)?.[1] ||
  String(status || "Unknown").replaceAll("_", " ");

const vendorName = (vendor) => {
  if (!vendor) return "Vendor unavailable";
  if (typeof vendor !== "object") return "Vendor details unavailable";
  return (
    vendor.businessName ||
    [vendor.firstName, vendor.lastName].filter(Boolean).join(" ") ||
    vendor.email ||
    "Vendor name unavailable"
  );
};

const customerName = (customer) =>
  customer
    ? [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
      customer.email ||
      "Customer name unavailable"
    : "Customer unavailable";

const formatMoney = (amount) =>
  `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleDateString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const uniqueOrderVendors = (items = []) => {
  const seen = new Set();
  return items.reduce((result, item) => {
    const vendor = item.vendor;
    const id = vendor && typeof vendor === "object" ? vendor._id : vendor;
    const key = String(id || vendorName(vendor));
    if (!seen.has(key)) {
      seen.add(key);
      result.push(vendor);
    }
    return result;
  }, []);
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({ total: 0, byStatus: {} });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getAdminOrderDirectory(
      {
        page,
        limit: PAGE_SIZE,
        ...(status ? { status } : {}),
        ...(search ? { search } : {}),
      },
      { signal: controller.signal },
    )
      .then((response) => {
        setOrders(Array.isArray(response.data) ? response.data : []);
        setTotal(Number(response.total) || 0);
        setTotalPages(Number(response.totalPages) || 0);
        setSummary(response.summary || { total: 0, byStatus: {} });
      })
      .catch((requestError) => {
        if (
          requestError.name !== "CanceledError" &&
          requestError.code !== "ERR_CANCELED"
        ) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load marketplace orders. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, status]);

  const cards = [
    ["Total Orders", summary.total || 0, "total"],
    ["Pending Payment", summary.byStatus?.pending_payment || 0, "pending"],
    ["Processing", summary.byStatus?.processing || 0, "processing"],
    ["Shipped", summary.byStatus?.shipped || 0, "shipped"],
    [
      "Out for Delivery",
      summary.byStatus?.out_for_delivery || 0,
      "out-for-delivery",
    ],
    ["Delivered", summary.byStatus?.delivered || 0, "delivered"],
    ["Cancelled", summary.byStatus?.cancelled || 0, "cancelled"],
  ];

  return (
    <section className="admin-orders">
      <header className="admin-orders__heading">
        <div>
          <h1>Orders</h1>
          <p>Monitor marketplace orders, payments, and fulfillment progress.</p>
        </div>
      </header>

      <div className="admin-orders__summary">
        {cards.map(([title, count, tone]) => (
          <article
            className={`admin-orders__summary-card admin-orders__summary-card--${tone}`}
            key={title}
          >
            <span>{title}</span>
            <strong>{Number(count).toLocaleString()}</strong>
          </article>
        ))}
      </div>

      <div className="admin-orders__toolbar">
        <label className="admin-orders__search">
          <Search size={17} aria-hidden="true" />
          <span className="admin-orders__sr-only">Search orders</span>
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search order ID, customer, or vendor"
          />
        </label>
        <label className="admin-orders__status-filter">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">
              All Orders ({Number(summary.total || 0).toLocaleString()})
            </option>
            {ORDER_STATUSES.map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p className="admin-orders__state" role="status">
          Loading orders…
        </p>
      ) : error ? (
        <p
          className="admin-orders__state admin-orders__state--error"
          role="alert"
        >
          {error}
        </p>
      ) : orders.length === 0 ? (
        <p className="admin-orders__state">
          {search || status
            ? "No orders match these filters."
            : "No orders have been placed yet."}
        </p>
      ) : (
        <>
          <div className="admin-orders__table-wrap">
            <table className="admin-orders__table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Vendor(s)</th>
                  <th scope="col">Items</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Payment</th>
                  <th scope="col">Order Status</th>
                  <th scope="col">Order Date</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const vendors = uniqueOrderVendors(order.items);
                  const isExpanded = expandedOrderId === order._id;
                  const itemCount = (order.items || []).reduce(
                    (count, item) => count + (Number(item.quantity) || 0),
                    0,
                  );
                  return (
                    <Fragment key={order._id}>
                      <tr key={order._id}>
                        <td>
                          <span className="admin-orders__reference">
                            {order.reference || "Reference unavailable"}
                          </span>
                          <span className="admin-orders__secondary">
                            ID : {String(order._id).slice(-8)}
                          </span>
                        </td>
                        <td>
                          <span className="admin-orders__primary">
                            {customerName(order.customer)}
                          </span>
                          <span className="admin-orders__secondary">
                            {order.customer?.email || "Email unavailable"}
                          </span>
                        </td>
                        <td>
                          {vendors.length
                            ? vendors.map((vendor, index) => (
                                <span
                                  className="admin-orders__vendor"
                                  key={`${order._id}-${index}`}
                                >
                                  {vendorName(vendor)}
                                </span>
                              ))
                            : "Vendor unavailable"}
                        </td>
                        <td>
                          {itemCount} item{itemCount === 1 ? "" : "s"}
                        </td>
                        <td className="admin-orders__amount">
                          {formatMoney(order.total)}
                        </td>
                        <td>
                          <span
                            className={`admin-orders__badge admin-orders__badge--payment-${order.paymentStatus || "unknown"}`}
                          >
                            {PAYMENT_LABELS[order.paymentStatus] ||
                              labelForStatus(order.paymentStatus)}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`admin-orders__badge admin-orders__badge--order-${order.status || "unknown"}`}
                          >
                            {labelForStatus(order.status)}
                          </span>
                        </td>
                        <td>{formatDate(order.createdAt)}</td>
                        <td>
                          <button
                            type="button"
                            className="admin-orders__view"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedOrderId(isExpanded ? null : order._id)
                            }
                          >
                            {isExpanded ? <X size={15} /> : <Eye size={15} />}
                            {isExpanded ? "Close" : "View"}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr
                          className="admin-orders__detail-row"
                          key={`${order._id}-details`}
                        >
                          <td colSpan={9}>
                            <div className="admin-orders__details">
                              <div className="admin-orders__detail-summary">
                                <p>
                                  <strong>Subtotal:</strong>{" "}
                                  {formatMoney(order.subtotal)}
                                </p>
                                <p>
                                  <strong>Shipping:</strong>{" "}
                                  {formatMoney(order.shipping)}
                                </p>
                                <p>
                                  <strong>Tax:</strong> {formatMoney(order.tax)}
                                </p>
                                <p>
                                  <strong>Payment reference:</strong>{" "}
                                  {order.reference || "N/A"}
                                </p>
                              </div>
                              <h2>Order items</h2>
                              {(order.items || []).length ? (
                                <div className="admin-orders__items">
                                  {order.items.map((item, index) => (
                                    <article
                                      className="admin-orders__item"
                                      key={`${order._id}-item-${index}`}
                                    >
                                      <div>
                                        <strong>
                                          {item.name ||
                                            item.product?.name ||
                                            "Product unavailable"}
                                        </strong>
                                        <span>
                                          SKU:{" "}
                                          {item.sku ||
                                            item.product?.sku ||
                                            "N/A"}
                                        </span>
                                      </div>
                                      <div>
                                        <strong>Vendor</strong>
                                        <span>{vendorName(item.vendor)}</span>
                                      </div>
                                      <div>
                                        <strong>Quantity / Price</strong>
                                        <span>
                                          {item.quantity || 0} ×{" "}
                                          {formatMoney(item.price)}
                                        </span>
                                      </div>
                                      <div>
                                        <strong>Item status</strong>
                                        <span>
                                          {labelForStatus(
                                            item.itemStatus || "active",
                                          )}
                                        </span>
                                      </div>
                                      {item.cancellationReason && (
                                        <div>
                                          <strong>Cancellation</strong>
                                          <span>{item.cancellationReason}</span>
                                        </div>
                                      )}
                                      {item.refundStatus &&
                                        item.refundStatus !== "none" && (
                                          <div>
                                            <strong>Refund status</strong>
                                            <span>
                                              {labelForStatus(
                                                item.refundStatus,
                                              )}
                                            </span>
                                          </div>
                                        )}
                                    </article>
                                  ))}
                                </div>
                              ) : (
                                <p>
                                  No item details are recorded for this order.
                                </p>
                              )}
                              {order.statusHistory?.length > 0 && (
                                <div className="admin-orders__history">
                                  <h2>Status history</h2>
                                  <ol>
                                    {order.statusHistory.map((entry, index) => (
                                      <li key={`${order._id}-history-${index}`}>
                                        <span>
                                          {labelForStatus(entry.status)}
                                        </span>
                                        <time
                                          dateTime={new Date(
                                            entry.at,
                                          ).toISOString()}
                                        >
                                          {formatDate(entry.at)}
                                        </time>
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <footer className="admin-orders__pagination">
            <span>
              {total.toLocaleString()} matching order{total === 1 ? "" : "s"}
            </span>
            <div>
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>
              <span>
                Page {page} of {Math.max(totalPages, 1)}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </footer>
        </>
      )}
    </section>
  );
};

export default AdminOrders;
