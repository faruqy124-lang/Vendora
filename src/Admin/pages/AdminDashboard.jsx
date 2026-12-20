import Header from "../../user/Components/Header/Header";
import { Navigate } from "react-router-dom";
import Sidebar from "../../user/Components/SideBar/Sidebar ";
import { useAuth } from "../../content/Auth.content";
import "./AdminDashboard.css";
import {
  User,
  ShoppingCart,
  Package,
  CreditCard,
  Store,
  AlertTriangle,
  Calendar,
  Download,
  ChevronDown,
} from "lucide-react";
import api from "../../services/Api";
import { subscribeDataChanges } from "../../services/DataSync";
import { getAllOrders } from "../../Hooks/Order.hook";
import { useEffect, useState, useMemo } from "react";

// ---------- Helpers ----------
const DAY_MS = 24 * 60 * 60 * 1000;
const CHART_DAYS = 90;

const naira = (n) =>
  `₦${Number(n || 0).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

// 1,250,000 -> ₦1.3M
const compact = (n) => {
  if (n >= 1e9) return `₦${(n / 1e9).toFixed(1).replace(/\.0$/, "")}B`;
  if (n >= 1e6) return `₦${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e3) return `₦${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return `₦${Math.round(n)}`;
};

// Compare this 30 days with the 30 days before it
const trend = (current, previous) => {
  if (previous === 0) {
    return current > 0
      ? { text: "↗ new", cls: "trend-up" }
      : { text: "↗ 0.0%", cls: "trend-up" };
  }
  const pct = ((current - previous) / previous) * 100;
  return {
    text: `${pct >= 0 ? "↗" : "↘"} ${Math.abs(pct).toFixed(1)}%`,
    cls: pct >= 0 ? "trend-up" : "trend-down",
  };
};

const timeAgo = (date) => {
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const vendorName = (v) =>
  v?.businessName ||
  [v?.firstName, v?.lastName].filter(Boolean).join(" ") ||
  "Vendor";

const buildPath = (points) =>
  points
    .map(
      ([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`,
    )
    .join(" ");

// 2026-12-09, matches the date keys the stats endpoint sends
const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const AdminDashboard = () => {
  const { user, loading } = useAuth();

  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [orders, setOrders] = useState([]);
  const [totalProduct, settotalProduct] = useState(0);
  const [totals, setTotals] = useState({ users: 0, vendors: 0 });
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalAmountProd, settotalAmountProd] = useState(0);
  const [totalOrders, setTotalOrders] = useState(null);
  const [totalRevenue, setTotalRevenue] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user?.role !== "admin") return; // don't call admin APIs for anyone else

    let active = true;

    const loadUsers = async () => {
      try {
        const [usersRes, vendorsRes] = await Promise.all([
          api.get("/getUser"),
          api.get("/getVendor"),
        ]);
        if (!active) return;
        setUsers(usersRes.data.data);
        setVendors(vendorsRes.data.data);
        setTotals({
          users: usersRes.data.total,
          vendors: vendorsRes.data.total,
        });
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message);
      }
    };

    const loadProductStats = async () => {
      try {
        const productStats = await api.get("/products/admin/stats");
        if (!active) return;
        settotalProduct(productStats.data.data.total);
        settotalAmountProd(productStats.data.data.totalAmount);
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message);
      }
    };

    const loadOrders = async () => {
      try {
        const [allOrders, orderStats] = await Promise.all([
          getAllOrders().catch((err) => {
            console.error("Orders failed:", err.message);
            return [];
          }),
          api.get("/orders/admin/stats").then((r) => r.data.data),
        ]);
        if (!active) return;
        setOrders(allOrders);
        setStats(orderStats);
        setTotalOrders(orderStats?.paid ?? null);
        setTotalRevenue(orderStats?.revenue ?? null);
      } catch (err) {
        if (active) {
          console.error("Order stats failed:", err.response?.status, err.response?.data || err.message);
          setError(err.response?.data?.message || err.message);
        }
      }
    };

    const loadInitialData = async () => {
      await Promise.all([loadUsers(), loadProductStats(), loadOrders()]);
      if (active) setDataLoading(false);
    };

    const unsubscribe = subscribeDataChanges(["users", "products", "orders"], ({ topics }) => {
      if (topics.includes("users")) loadUsers();
      if (topics.includes("products")) loadProductStats();
      if (topics.includes("orders")) loadOrders();
    });

    loadInitialData();
    return () => {
      active = false;
      unsubscribe();
    };
  }, [user]);

  // ---------- Everything below is computed from the real data ----------
  const analytics = useMemo(() => {
    const now = Date.now();
    const d30 = now - 30 * DAY_MS;
    const d60 = now - 60 * DAY_MS;
    const inRange = (date, from, to) => {
      const t = new Date(date).getTime();
      return t >= from && t < to;
    };

    const active = orders.filter((o) => o.status !== "cancelled");

    // Stat cards (fallbacks, used only if the stats endpoint failed)
    const revenue = active.reduce((s, o) => s + (o.total || 0), 0);
    const revenueNow = active
      .filter((o) => inRange(o.createdAt, d30, now + 1))
      .reduce((s, o) => s + (o.total || 0), 0);
    const revenuePrev = active
      .filter((o) => inRange(o.createdAt, d60, d30))
      .reduce((s, o) => s + (o.total || 0), 0);

    const ordersNow = orders.filter((o) =>
      inRange(o.createdAt, d30, now + 1),
    ).length;
    const ordersPrev = orders.filter((o) =>
      inRange(o.createdAt, d60, d30),
    ).length;

    const usersNow = users.filter(
      (u) => u.createdAt && inRange(u.createdAt, d30, now + 1),
    ).length;
    const usersPrev = users.filter(
      (u) => u.createdAt && inRange(u.createdAt, d60, d30),
    ).length;
    const vendorsNow = vendors.filter(
      (v) => v.createdAt && inRange(v.createdAt, d30, now + 1),
    ).length;
    const vendorsPrev = vendors.filter(
      (v) => v.createdAt && inRange(v.createdAt, d60, d30),
    ).length;

    // 90 day chart: one bucket per day
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setTime(start.getTime() - (CHART_DAYS - 1) * DAY_MS);

    const revBuckets = new Array(CHART_DAYS).fill(0);
    const cntBuckets = new Array(CHART_DAYS).fill(0);

    if (stats?.daily) {
      // Preferred: the server already added up each day
      const byDate = new Map(stats.daily.map((d) => [d.date, d]));
      for (let i = 0; i < CHART_DAYS; i++) {
        const row = byDate.get(dateKey(new Date(start.getTime() + i * DAY_MS)));
        revBuckets[i] = row?.revenue || 0;
        cntBuckets[i] = row?.orders || 0;
      }
    } else {
      // Fallback if the stats call failed: use the orders list
      active.forEach((o) => {
        const t = new Date(o.createdAt).getTime();
        if (t < start.getTime()) return;
        const idx = Math.min(
          CHART_DAYS - 1,
          Math.floor((t - start.getTime()) / DAY_MS),
        );
        revBuckets[idx] += o.total || 0;
        cntBuckets[idx] += 1;
      });
    }

    const maxRev = Math.max(...revBuckets, 1);
    const maxCnt = Math.max(...cntBuckets, 1);
    const toPoints = (buckets, max) =>
      buckets.map((v, i) => [
        (i / (CHART_DAYS - 1)) * 1000,
        300 - (v / max) * 290,
      ]);
    const revPoints = toPoints(revBuckets, maxRev);
    const cntPoints = toPoints(cntBuckets, maxCnt);
    const revLine = buildPath(revPoints);

    const peakIdx = revBuckets.indexOf(Math.max(...revBuckets));
    const peakDate = new Date(start.getTime() + peakIdx * DAY_MS);

    const chart = {
      revLine,
      revArea: `${revLine} L 1000 300 L 0 300 Z`,
      cntLine: buildPath(cntPoints),
      dots: [0.3, 0.6, 1].map(
        (f) => revPoints[Math.round(f * (CHART_DAYS - 1))],
      ),
      yLabels: [1, 0.75, 0.5, 0.25, 0].map((f) =>
        f === 0 ? "₦0" : compact(maxRev * f),
      ),
      xLabels: [0, 1 / 3, 2 / 3, 1].map((f) =>
        new Date(
          start.getTime() + Math.round(f * (CHART_DAYS - 1)) * DAY_MS,
        ).toLocaleDateString("en-NG", { month: "short" }),
      ),
      peakValue: revBuckets[peakIdx],
      peakLabel: peakDate.toLocaleDateString("en-NG", {
        month: "short",
        day: "numeric",
      }),
    };

    // ---------- Top vendors by sales volume ----------
    // Every vendor appears (even with ₦0), so if you have ≤5 vendors
    // they all show; if you have more, only the top 5 by sales do.
    const salesByVendor = new Map();
    active.forEach((o) =>
      o.items.forEach((i) => {
        const ref = i.vendor;
        const id = ref ? String(ref._id || ref) : null;
        if (!id) return; // skip unpopulated refs
        salesByVendor.set(
          id,
          (salesByVendor.get(id) || 0) + i.price * i.quantity,
        );
      }),
    );

    const vendorMeta = new Map(vendors.map((v) => [String(v._id), v]));
    const allIds = new Set([...vendorMeta.keys(), ...salesByVendor.keys()]);

    const ranked = [...allIds]
      .map((id) => {
        const v = vendorMeta.get(id);
        return {
          name: v ? vendorName(v) : "Vendor",
          amount: salesByVendor.get(id) || 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const top5 = ranked.slice(0, 5);
    const itemsTotal = ranked.reduce((s, v) => s + v.amount, 0);
    const top5Total = top5.reduce((s, v) => s + v.amount, 0);

    // Recent activity: orders, status changes and new vendors
    const events = [];
    orders.forEach((o) => {
      const id = o._id.slice(-6).toUpperCase();
      events.push({
        kind: "order",
        dot: "dot-green",
        title: `New order placed: #${id} · ${naira(o.total)}`,
        desc: `Payment confirmed · ${o.items.length} item${o.items.length > 1 ? "s" : ""}`,
        at: new Date(o.createdAt),
      });
      (o.statusHistory || []).forEach((h) => {
        const at = new Date(h.at || o.createdAt);
        if (h.status === "shipped" || h.status === "out_for_delivery") {
          events.push({
            kind: "order",
            dot: "dot-blue",
            title: `Order #${id} dispatched`,
            desc: "Vendor accepted and shipped the order",
            at,
          });
        } else if (h.status === "delivered") {
          events.push({
            kind: "order",
            dot: "dot-green",
            title: `Order #${id} delivered`,
            desc: "Delivery completed",
            at,
          });
        } else if (h.status === "cancelled") {
          events.push({
            kind: "alert",
            dot: "dot-red",
            title: `Order #${id} cancelled`,
            desc: "Cancelled before dispatch",
            at,
          });
        }
      });
    });
    vendors.forEach((v) => {
      if (!v.createdAt) return;
      events.push({
        kind: "vendor",
        dot: "dot-green",
        title: `New vendor registered: ${vendorName(v)}`,
        desc: "Account created",
        at: new Date(v.createdAt),
      });
    });
    events.sort((a, b) => b.at - a.at);

    // Trends: prefer the server's numbers, fall back to the orders list
    const revenueTrend = stats
      ? trend(stats.last30.revenue, stats.prev30.revenue)
      : trend(revenueNow, revenuePrev);
    const ordersTrend = stats
      ? trend(stats.last30.orders, stats.prev30.orders)
      : trend(ordersNow, ordersPrev);

    return {
      revenue,
      orderCount: orders.length,
      revenueTrend,
      ordersTrend,
      usersTrend: trend(usersNow, usersPrev),
      vendorsTrend: trend(vendorsNow, vendorsPrev),
      momPeak: revenueTrend,
      chart,
      top5,
      top5Max: top5[0]?.amount || 1,
      sharePct: itemsTotal ? (top5Total / itemsTotal) * 100 : 0,
      activity: events.slice(0, 5),
    };
  }, [orders, users, vendors, stats]);

  if (loading) return <div className="dashboard-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  const { chart } = analytics;

  return (
    <>
      <title>Vendora - Dashboard</title>
      <Header />
      <Sidebar role={user.role} />
      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            <div className="dashboard-content">
              {/* Top Header Area */}
              <div className="page-header">
                <div className="header-left">
                  <div className="telemetry-badge">
                    <span className="dot"></span> LIVE TELEMETRY{" "}
                    <span className="sync-text">• Sync: 4s ago</span>
                  </div>
                  <h1>Platform overview</h1>
                </div>
                <div className="header-right">
                  <button className="btn btn-outline">
                    <Calendar size={16} />
                    Last 30 days
                    <ChevronDown size={14} style={{ marginLeft: "8px" }} />
                  </button>
                  <button className="btn btn-primary">
                    <Download size={16} />
                    Export KPI
                  </button>
                </div>
              </div>
              {/* Stats Cards Row */}
              <div className="stats-grid">
                {/* Card 1 */}
                <div className="stat-card">
                  <div className="stat-header">
                    <span>Total users</span>{" "}
                    <span className="stat-icon stat-icon-users">
                      <User size={16} />
                    </span>
                  </div>
                  <div className="stat-value">
                    {dataLoading ? "…" : totals.users}
                  </div>
                  <div className="stat-trend">
                    <span className={analytics.usersTrend.cls}>
                      {analytics.usersTrend.text}
                    </span>{" "}
                    vs prev
                  </div>
                </div>
                {/* Card 2 */}
                <div className="stat-card">
                  <div className="stat-header">
                    <span>Total orders</span>{" "}
                    <span className="stat-icon stat-icon-orders">
                      <ShoppingCart size={16} />
                    </span>
                  </div>
                  <div className="stat-value">
                    {dataLoading
                      ? "…"
                      : (totalOrders ?? analytics.orderCount).toLocaleString()}
                  </div>
                  <div className="stat-trend">
                    <span className={analytics.ordersTrend.cls}>
                      {analytics.ordersTrend.text}
                    </span>{" "}
                    vs prev
                  </div>
                </div>
                {/* Card 3 */}
                <div className="stat-card">
                  <div className="stat-header">
                    <span>Total products</span>{" "}
                    <span className="stat-icon stat-icon-products">
                      <Package size={16} />
                    </span>
                  </div>
                  <div className="stat-value">
                    {dataLoading ? "..." : totalProduct}
                  </div>
                  <div className="stat-trend">
                    <span className="text-muted">in catalog</span>
                  </div>
                </div>
                {/* Card 4 */}
                <div className="stat-card">
                  <div className="stat-header">
                    <span>Platform revenue</span>{" "}
                    <span className="stat-icon stat-icon-revenue">
                      <CreditCard size={16} />
                    </span>
                  </div>
                  <div className="stat-value">
                    {dataLoading
                      ? "…"
                      : naira(totalRevenue ?? analytics.revenue)}
                  </div>
                  <div className="stat-trend">
                    <span className={analytics.revenueTrend.cls}>
                      {analytics.revenueTrend.text}
                    </span>{" "}
                    vs prev
                  </div>
                </div>
                {/* Card 5 */}
                <div className="stat-card">
                  <div className="stat-header">
                    <span>Total vendors</span>{" "}
                    <span className="stat-icon stat-icon-vendors">
                      <Store size={16} />
                    </span>
                  </div>
                  <div className="stat-value">
                    {dataLoading ? "…" : totals.vendors}
                  </div>
                  <div className="stat-trend">
                    <span className={analytics.vendorsTrend.cls}>
                      {analytics.vendorsTrend.text}
                    </span>{" "}
                    vs prev
                  </div>
                </div>
              </div>

              {/* Middle Section (Chart & Top Vendors) */}
              <div className="middle-grid">
                {/* Chart Area */}
                <div className="panel chart-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Platform revenue, last 90 days</h2>
                      <p className="subtitle">
                        Gross aggregate transactions & order velocity
                      </p>
                    </div>
                    <div className="legend">
                      <span className="legend-item">
                        <span className="dot dot-purple"></span> Revenue (₦)
                      </span>
                      <span className="legend-item">
                        <span className="dot dot-green"></span> Orders (Qty)
                      </span>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="chart-mockup">
                    <div className="y-axis">
                      {chart.yLabels.map((l, i) => (
                        <span key={i}>{l}</span>
                      ))}
                    </div>
                    <div className="chart-area">
                      <div className="grid-lines">
                        <div className="line"></div>
                        <div className="line"></div>
                        <div className="line"></div>
                        <div className="line"></div>
                        <div className="line"></div>
                      </div>
                      <svg
                        className="chart-svg"
                        preserveAspectRatio="none"
                        viewBox="0 0 1000 300"
                      >
                        <path d={chart.revArea} fill="rgba(99, 91, 255, 0.1)" />
                        <path
                          d={chart.revLine}
                          fill="none"
                          stroke="#635bff"
                          strokeWidth="3"
                        />
                        <path
                          d={chart.cntLine}
                          fill="none"
                          stroke="#00c48c"
                          strokeWidth="2"
                        />
                        {chart.dots.map(([cx, cy], i) => (
                          <circle
                            key={i}
                            cx={cx}
                            cy={cy}
                            r="4"
                            fill="#635bff"
                          />
                        ))}
                      </svg>
                    </div>
                  </div>
                  <div className="x-axis">
                    {chart.xLabels.map((l, i) => (
                      <span key={i}>{l}</span>
                    ))}
                  </div>

                  <div className="chart-footer">
                    <div className="footer-stat">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#635bff"
                        strokeWidth="2"
                      >
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                      </svg>
                      {chart.peakValue > 0 ? (
                        <>
                          <strong>
                            Peak velocity recorded on {chart.peakLabel}:
                          </strong>{" "}
                          {naira(chart.peakValue)} in one day.{" "}
                          <span className="text-muted">
                            {analytics.momPeak.text} vs previous 30 days
                          </span>
                        </>
                      ) : (
                        <strong>No sales recorded in this period yet.</strong>
                      )}
                    </div>
                  </div>
                </div>

                {/* Top Vendors Panel */}
                <div className="panel vendors-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Top 5 vendors</h2>
                      <p className="subtitle">Ranked by volume settlement</p>
                    </div>
                    <a href="#" className="link">
                      Full roster
                    </a>
                  </div>

                  <div className="vendor-list">
                    {analytics.top5.length === 0 ? (
                      <p className="subtitle">No vendors registered yet.</p>
                    ) : (
                      analytics.top5.map((v, i) => (
                        <VendorItem
                          key={v.name + i}
                          rank={String(i + 1).padStart(2, "0")}
                          name={v.name}
                          amount={naira(v.amount)}
                          width={`${Math.max(
                            4,
                            (v.amount / analytics.top5Max) * 100,
                          )}%`}
                        />
                      ))
                    )}
                  </div>

                  <div className="vendor-footer">
                    <span>Top 5 vendor share</span>
                    <strong>{analytics.sharePct.toFixed(1)}% GMV</strong>
                  </div>
                </div>
              </div>

              {/* Bottom Section (Recent Activity) */}
              <div className="panel activity-panel">
                <div className="panel-header">
                  <div>
                    <h2>Recent activity</h2>
                    <p className="subtitle">
                      Operational transactions and automated dispatch triggers
                    </p>
                  </div>
                  <a href="#" className="link">
                    View all logs →
                  </a>
                </div>

                <div className="activity-list">
                  {analytics.activity.length === 0 ? (
                    <p className="subtitle">No activity yet.</p>
                  ) : (
                    analytics.activity.map((e, i) => (
                      <ActivityItem
                        key={i}
                        icon={ICONS[e.kind]}
                        statusClass={e.dot}
                        title={e.title}
                        desc={e.desc}
                        time={timeAgo(e.at)}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </section>
    </>
  );
};

// --- Helper Components ---

const VendorItem = ({ rank, name, amount, width }) => (
  <div className="vendor-item">
    <div className="vendor-info">
      <span className="vendor-rank">{rank}</span>
      <span className="vendor-name">{name}</span>
      <span className="vendor-amount">{amount}</span>
    </div>
    <div className="progress-bar">
      <div className="progress-fill" style={{ width }}></div>
    </div>
  </div>
);

const ActivityItem = ({ icon, statusClass, title, desc, time }) => (
  <div className="activity-item">
    <div className="activity-icon-wrap">
      {icon}
      <span className={`status-dot ${statusClass}`}></span>
    </div>
    <div className="activity-content">
      <div className="activity-title">{title}</div>
      <div className="activity-desc">{desc}</div>
    </div>
    <div className="activity-time">{time}</div>
  </div>
);

// Same icons as before, one per kind of activity
const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "#555",
  strokeWidth: 2,
};

const ICONS = {
  vendor: (
    <svg {...iconProps}>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
      <polyline points="9 22 9 12 15 12 15 22"></polyline>
    </svg>
  ),
  order: (
    <svg {...iconProps}>
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  ),
  alert: (
    <svg {...iconProps}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <line x1="12" y1="9" x2="12" y2="13"></line>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  ),
};

export default AdminDashboard;
