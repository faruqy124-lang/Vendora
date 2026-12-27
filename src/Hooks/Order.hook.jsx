import api from "../services/Api"; // adjust the path to match your project

// Every function returns clean data (not the Axios wrapper) and throws a
// readable Error, so any dashboard can use them the same way.
const unwrap = async (request, key) => {
  try {
    const res = await request;
    return key ? res.data[key] : res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || err.message);
  }
};

// ---------- Customer ----------
export const getMyOrders = (status) =>
  unwrap(api.get("/orders", { params: status ? { status } : {} }), "orders");

export const getOrderById = (id) => unwrap(api.get(`/orders/${id}`), "order");

export const getMyRefunds = () =>
  unwrap(api.get("/orders/refunds"));

export const cancelMyOrder = (id) =>
  unwrap(api.patch(`/orders/${id}/cancel`), "order");

// ---------- Vendor ----------
export const getVendorOrders = (status) =>
  unwrap(
    api.get("/orders/vendor/all", { params: status ? { status } : {} }),
    "orders",
  );

export const updateOrderStatus = (id, status) =>
  unwrap(api.patch(`/orders/${id}/status`, { status }), "order");

// ---------- Admin (backend route still needs to be added) ----------
export const getAllOrders = (status) =>
  unwrap(
    api.get("/orders/admin/all", { params: status ? { status } : {} }),
    "orders",
  );

export const getAdminOrderDirectory = (params = {}, config = {}) =>
  api.get("/orders/admin/management", { params, ...config }).then((res) => res.data);

// ---------- Shared helpers ----------
export const ORDER_STATUS_LABELS = {
  pending_payment: "Pending payment",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

// What a vendor/admin is allowed to move an order to next
export const NEXT_STATUSES = {
  processing: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
  pending_payment: [],
};
