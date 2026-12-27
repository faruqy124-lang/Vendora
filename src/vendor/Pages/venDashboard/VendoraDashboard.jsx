import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../../user/Components/SideBar/Sidebar ";
import Header from "../../../user/Components/Header/Header";
import { useAuth } from "../../../content/Auth.content";
import { useToast } from "../../../components/ToastNotifications";
import "./VendorDasboard.css";
import { FaGreaterThan, FaLessThan } from "react-icons/fa";
import {
  Wallet,
  Package,
  Warehouse,
  Flag,
  Users,
  Clock,
  Download,
  CreditCard,
  ChevronDown,
  ArrowRight,
  Truck,
  MoreVertical,
} from "lucide-react";
import useProducts from "../../../Hooks/GetProduct";
import { useOrders } from "../../../Hooks/UseOrder";
import { getVendorOrders, updateOrderStatus } from "../../../Hooks/Order.hook";
import OrdersVendor from "../../components/Orders.vendor";
import Analytics from "../../components/Analytics";

// --- Reusable Icon Badge Component ---
const IconBadge = ({ icon: Icon, colorClass, title }) => (
  <span className={`vd-icon-badge ${colorClass}`} title={title}>
    <Icon size={16} aria-hidden="true" />
  </span>
);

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

const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 5;
const CIRCUMFERENCE = 238.76; // 2 * PI * 38 (the donut radius)

// The backend only returns this vendor's items, so this is their earnings
const orderEarnings = (order) =>
  order.items.reduce((s, i) => s + (i.itemStatus === "cancelled" ? 0 : i.price * i.quantity), 0);

const hasActiveItems = (order) => order.items.some((item) => item.itemStatus !== "cancelled");

const customerName = (order) =>
  order.customer?.name || order.customer?.email || "Customer";

const initials = (name) =>
  name
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

const VendoraDashboard = () => {
  const { user } = useAuth();
  const showToast = useToast();
  const { products } = useProducts();
  const { orders, loading, error, refresh, replaceOrder } = useOrders(getVendorOrders);

  const [days, setDays] = useState(30);
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  const inventoryWorth = products.reduce(
    (sum, p) => sum + Number(p.price) * Number(p.stock || 0),
    0,
  );

  // ---------- Stats from real orders ----------
  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== "cancelled" && hasActiveItems(o));
    const revenue = active.reduce((s, o) => s + orderEarnings(o), 0);
    const customers = new Set(
      active.map((o) => String(o.customer?._id || o.customer)),
    );
    const pending = active.filter((o) => o.status === "processing").length;

    const delivered = active.filter((o) => o.status === "delivered").length;
    const shipped = active.filter(
      (o) => o.status === "shipped" || o.status === "out_for_delivery",
    ).length;
    const total = delivered + shipped + pending;

    return {
      revenue,
      orderCount: active.length,
      customerCount: customers.size,
      pending,
      delivered,
      shipped,
      total,
    };
  }, [orders]);

  // ---------- Donut segments ----------
  const donut = useMemo(() => {
    const parts = [
      {
        key: "delivered",
        color: "#059669",
        dot: "vd-dot-green",
        label: "Delivered",
        n: stats.delivered,
      },
      {
        key: "shipped",
        color: "#2563EB",
        dot: "vd-dot-blue",
        label: "Shipped",
        n: stats.shipped,
      },
      {
        key: "pending",
        color: "#D97706",
        dot: "vd-dot-orange",
        label: "Pending",
        n: stats.pending,
      },
    ];
    let offset = 0;
    return parts.map((p) => {
      const pct = stats.total ? p.n / stats.total : 0;
      const seg = { ...p, pct, dash: pct * CIRCUMFERENCE, offset: -offset };
      offset += pct * CIRCUMFERENCE;
      return seg;
    });
  }, [stats]);

  // ---------- Revenue chart for the selected range ----------
  const chart = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setTime(start.getTime() - (days - 1) * DAY_MS);

    const buckets = new Array(days).fill(0);
    let rangeRevenue = 0;
    let rangeOrders = 0;

    orders.forEach((o) => {
      if (o.status === "cancelled" || !hasActiveItems(o)) return;
      const t = new Date(o.createdAt).getTime();
      if (t < start.getTime()) return;
      const idx = Math.min(
        days - 1,
        Math.floor((t - start.getTime()) / DAY_MS),
      );
      const e = orderEarnings(o);
      buckets[idx] += e;
      rangeRevenue += e;
      rangeOrders += 1;
    });

    const max = Math.max(...buckets, 1);
    const points = buckets.map((v, i) => [
      (i / (days - 1)) * 680,
      150 - (v / max) * 130,
    ]);
    const line = points
      .map(
        ([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)},${y.toFixed(1)}`,
      )
      .join(" ");

    const labels = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const d = new Date(start.getTime() + Math.round(f * (days - 1)) * DAY_MS);
      return d.toLocaleDateString("en-NG", { month: "short", day: "2-digit" });
    });

    return {
      line,
      area: `${line} L 680,150 L 0,150 Z`,
      last: points[points.length - 1],
      labels,
      peak: Math.max(...buckets),
      avgTicket: rangeOrders ? rangeRevenue / rangeOrders : 0,
    };
  }, [orders, days]);

  // ---------- Recent orders table (paged) ----------
  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const pageOrders = orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleShip = async (order) => {
    setBusyId(order._id);
    try {
      const updated = await updateOrderStatus(order._id, "shipped");
      // Keep only this vendor's items, as the list endpoint does
      const mine = new Set(order.items.map((i) => String(i._id)));
      replaceOrder({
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
    <>
      <title>Vendora - Dashboard</title>
      <Header />
      <Sidebar role={user?.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            <div className="vendor-dashboard-container">
            <div className="vd-flex-col">
              <div className="vd-page-wrapper">
                {/* Top Action & Store Context Bar */}
                <div className="vd-top-bar">
                  <div className="vd-store-context">
                    <div className="vd-title-row">
                      <span className="vd-headline-xl">
                        Welcome back,{" "}
                        <span
                          style={{ color: "blue", textTransform: "capitalize" }}
                        >
                          {" "}
                          {user?.businessName || user?.firstName}.
                        </span>
                      </span>
                    
                    </div>
                    <p className="vd-body-md vd-text-muted vd-mt-xs">
                      Your sales, stock and orders at a glance.
                    </p>
                  </div>
                  {/* <div className="vd-top-actions">
                    <button className="vd-btn-outline">
                      <Download size={16} />
                      <span>Statement</span>
                    </button>
                    <button className="vd-btn-primary">
                      <CreditCard size={16} />
                      <span>Withdraw</span>
                    </button>
                  </div> */}
                </div>

                {/* Row 1: 6 Stat Cards Grid */}
                <div className="vd-stats-grid">
                  <div className="vd-stat-card">
                    <div className="vd-stat-header">
                      <span className="vd-label-md vd-text-muted">
                        Total revenue
                      </span>
                      <IconBadge
                        icon={Wallet}
                        colorClass="vd-badge-indigo"
                        title="Total revenue"
                      />
                    </div>
                    <div className="vd-stat-body">
                      <div className="vd-headline-lg">
                        {naira(stats.revenue)}
                      </div>
                      <div className="vd-stat-trend vd-trend-neutral">
                        <span className="vd-text-muted vd-font-normal">
                          from {stats.orderCount} orders
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="vd-stat-card">
                    <div className="vd-stat-header">
                      <span className="vd-label-md vd-text-muted">
                        Products uploaded
                      </span>
                      <IconBadge
                        icon={Package}
                        colorClass="vd-badge-indigo"
                        title="Products uploaded"
                      />
                    </div>
                    <div className="vd-stat-body">
                      <div className="vd-headline-lg">{products.length}</div>
                      <div className="vd-stat-trend vd-trend-neutral">
                        <span className="vd-text-muted vd-font-normal">
                          in your catalog
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="vd-stat-card">
                    <div className="vd-stat-header">
                      <span className="vd-label-md vd-text-muted">
                        Inventory worth
                      </span>
                      <IconBadge
                        icon={Warehouse}
                        colorClass="vd-badge-slate"
                        title="Inventory worth"
                      />
                    </div>
                    <div className="vd-stat-body">
                      <div className="vd-headline-lg">
                        {naira(inventoryWorth)}
                      </div>
                      <div className="vd-stat-trend vd-trend-neutral">
                        <span className="vd-text-muted vd-font-normal">
                          price x stock
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* <div className="vd-stat-card">
                    <div className="vd-stat-header">
                      <span className="vd-label-md vd-text-muted">
                        Flagged products
                      </span>
                      <IconBadge
                        icon={Flag}
                        colorClass="vd-badge-red"
                        title="Flagged products"
                      />
                    </div>
                    <div className="vd-stat-body">
                      <div className="vd-headline-lg">3</div>
                      <div className="vd-stat-trend vd-trend-negative">
                        <span className="vd-text-muted vd-font-normal">
                          policy review
                        </span>
                      </div>
                    </div>
                  </div> */}

                  <div className="vd-stat-card">
                    <div className="vd-stat-header">
                      <span className="vd-label-md vd-text-muted">
                        Customers served
                      </span>
                      <IconBadge
                        icon={Users}
                        colorClass="vd-badge-teal"
                        title="Customers served"
                      />
                    </div>
                    <div className="vd-stat-body">
                      <div className="vd-headline-lg">
                        {stats.customerCount}
                      </div>
                      <div className="vd-stat-trend vd-trend-neutral">
                        <span className="vd-text-muted vd-font-normal">
                          unique buyers
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="vd-stat-card">
                    <div className="vd-stat-header">
                      <span className="vd-label-md vd-text-muted">
                        Pending orders
                      </span>
                      <IconBadge
                        icon={Clock}
                        colorClass="vd-badge-red"
                        title="Pending orders"
                      />
                    </div>
                    <div className="vd-stat-body">
                      <div className="vd-headline-lg">{stats.pending}</div>
                      <div className="vd-stat-trend vd-trend-negative">
                        <span className="vd-text-muted vd-font-normal">
                          awaiting your acceptance
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 2: Analytical Visualizations */}
                <div className="vd-charts-grid">
                  {/* Left Card: Revenue chart */}
                  <div className="vd-card vd-chart-card-lg">
                    <div className="vd-card-header">
                      <div>
                        <div className="vd-title-row">
                          <span className="vd-headline-md">
                            Revenue, last {days} days
                          </span>
                          <span className="vd-badge-tag">REALTIME</span>
                        </div>
                        <p className="vd-body-sm vd-text-muted">
                          Earnings from your items, excluding cancelled orders
                        </p>
                      </div>
                      <div className="vd-select-wrapper">
                        <select
                          className="vd-select"
                          value={days}
                          onChange={(e) => setDays(Number(e.target.value))}
                        >
                          <option value={30}>Last 30 days</option>
                          <option value={14}>Last 14 days</option>
                          <option value={90}>Current quarter</option>
                        </select>
                        <ChevronDown size={16} className="vd-select-icon" />
                      </div>
                    </div>

                    <div className="vd-chart-area">
                      <svg
                        className="vd-line-chart"
                        preserveAspectRatio="none"
                        viewBox="0 0 680 180"
                      >
                        <defs>
                          <linearGradient
                            id="revGrad"
                            x1="0"
                            x2="0"
                            y1="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#4F46E5"
                              stopOpacity="0.16"
                            ></stop>
                            <stop
                              offset="100%"
                              stopColor="#4F46E5"
                              stopOpacity="0.00"
                            ></stop>
                          </linearGradient>
                        </defs>
                        {[0, 50, 100].map((y) => (
                          <line
                            key={y}
                            stroke="#eeeeee"
                            strokeDasharray="3,3"
                            strokeWidth="1"
                            x1="0"
                            x2="680"
                            y1={y}
                            y2={y}
                          ></line>
                        ))}
                        <line
                          stroke="#eeeeee"
                          strokeWidth="1"
                          x1="0"
                          x2="680"
                          y1="150"
                          y2="150"
                        ></line>
                        <path d={chart.area} fill="url(#revGrad)"></path>
                        <path
                          d={chart.line}
                          fill="none"
                          stroke="#4F46E5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                        ></path>
                        <circle
                          cx={chart.last[0]}
                          cy={chart.last[1]}
                          fill="#4F46E5"
                          r="5"
                        ></circle>
                      </svg>
                      <div className="vd-chart-x-axis">
                        {chart.labels.map((l, i) => (
                          <span key={i}>{l}</span>
                        ))}
                      </div>
                    </div>

                    <div className="vd-chart-footer">
                      <div className="vd-chart-legend">
                        <div className="vd-legend-item">
                          <span className="vd-dot vd-dot-primary"></span>
                          <span className="vd-label-sm">
                            Peak Daily: {naira(chart.peak)}
                          </span>
                        </div>
                        <div className="vd-legend-item">
                          <span className="vd-dot vd-dot-secondary"></span>
                          <span className="vd-label-sm vd-text-muted">
                            Avg Order: {naira(chart.avgTicket)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                 <Analytics orders={orders} />
                </div>

                <OrdersVendor
                  orders={orders}
                  loading={loading}
                  error={error}
                  onRetry={refresh}
                  replaceOrder={replaceOrder}
                />
              </div>
            </div>
            </div>
          </div>
        </main>
      </section>
    </>
  );
};

export default VendoraDashboard;
