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
import { useEffect } from "react";
import { useState } from "react";

const AdminDashboard = () => {
  const { user, loading } = useAuth();

  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [totalProduct, settotalProduct] = useState(0);
  const [totals, setTotals] = useState({ users: 0, vendors: 0 });
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user?.role !== "admin") return; // don't call admin APIs for anyone else

    const loadData = async () => {
      try {
        const [usersRes, vendorsRes, productStats] = await Promise.all([
          api.get("/getUser"),
          api.get("/getVendor"),
          api.get("/products/admin/stats"),
        ]);
        setUsers(usersRes.data.data);
        setVendors(vendorsRes.data.data);
        settotalProduct(productStats.data.data.total);

        setTotals({
          users: usersRes.data.total,
          vendors: vendorsRes.data.total,
        });
      } catch (err) {
        console.log(err.response?.status, err.response?.data || err.message);
        setError(err.response?.data?.message || err.message);
      } finally {
        setDataLoading(false);
      }
    };

    loadData();
  }, [user]);

  if (loading) return <div className="dashboard-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  return (
    <>
      <title>Vendora - Dashboard</title>
      <Header />
      <Sidebar role={user.role} />
      <section className="content-section">
        <main className="main-wrapper">
          <div
            className="container"
            style={{
              padding: "0",
              margin: "0",
              display: "flex",
              flexDirection: "column",
              gap: "1.7rem",
            }}
          >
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
                    <span className="trend-up">↗ 8.0%</span> vs prev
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
                  <div className="stat-value">4,290</div>
                  <div className="stat-trend">
                    <span className="trend-up">↗ 15.2%</span> vs prev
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
                <div className="stat-value">{dataLoading ? "..." : totalProduct}</div>
                  <div className="stat-trend">
                    <span className="trend-up">↗ 5.3%</span> vs prev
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
                  <div className="stat-value">$182,400</div>
                  <div className="stat-trend">
                    <span className="trend-up">↗ 15.0%</span> vs prev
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
                    <span className="trend-up">↗ 6.4%</span> vs prev
                  </div>
                </div>
                {/* Card 6 */}
                <div className="stat-card">
                  <div className="stat-header">
                    <span>Open disputes</span>{" "}
                    <span className="stat-icon stat-icon-disputes">
                      <AlertTriangle size={16} />
                    </span>
                  </div>
                  <div className="stat-value">12</div>
                  <div className="stat-trend">
                    <span className="trend-down">↘ 3.2%</span> mitigated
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
                        <span className="dot dot-purple"></span> Revenue ($)
                      </span>
                      <span className="legend-item">
                        <span className="dot dot-green"></span> Orders (Qty)
                      </span>
                    </div>
                  </div>

                  {/* Mock Chart */}
                  <div className="chart-mockup">
                    <div className="y-axis">
                      <span>$200K</span>
                      <span>$150K</span>
                      <span>$100K</span>
                      <span>$50K</span>
                      <span>$0</span>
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
                        <path
                          d="M 0 250 Q 150 200 300 150 T 600 100 T 1000 50 L 1000 300 L 0 300 Z"
                          fill="rgba(99, 91, 255, 0.1)"
                        />
                        <path
                          d="M 0 250 Q 150 200 300 150 T 600 100 T 1000 50"
                          fill="none"
                          stroke="#635bff"
                          strokeWidth="3"
                        />
                        <path
                          d="M 0 280 Q 150 260 300 230 T 600 180 T 1000 110"
                          fill="none"
                          stroke="#00c48c"
                          strokeWidth="2"
                        />
                        <circle cx="300" cy="150" r="4" fill="#635bff" />
                        <circle cx="600" cy="100" r="4" fill="#635bff" />
                        <circle cx="1000" cy="50" r="4" fill="#635bff" />
                      </svg>
                    </div>
                  </div>
                  <div className="x-axis">
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                    <span>Nov</span>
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
                      <strong>Peak velocity recorded in early November:</strong>{" "}
                      $182,400 aggregate run-rate.{" "}
                      <span className="text-muted">+22.4% MoM peak</span>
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
                    <VendorItem
                      rank="01"
                      name="TechNova Store"
                      amount="$48,299"
                      width="95%"
                    />
                    <VendorItem
                      rank="02"
                      name="FitLife Tech"
                      amount="$36,140"
                      width="75%"
                    />
                    <VendorItem
                      rank="03"
                      name="EcoWear Boutique"
                      amount="$28,920"
                      width="60%"
                    />
                    <VendorItem
                      rank="04"
                      name="Artisan Home"
                      amount="$19,450"
                      width="40%"
                    />
                    <VendorItem
                      rank="05"
                      name="GadgetHub"
                      amount="$14,800"
                      width="30%"
                    />
                  </div>

                  <div className="vendor-footer">
                    <span>Top 5 vendor share</span>
                    <strong>80.9% GMV</strong>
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
                  <ActivityItem
                    icon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#555"
                        strokeWidth="2"
                      >
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        <polyline points="9 22 9 12 15 12 15 22"></polyline>
                      </svg>
                    }
                    statusClass="dot-green"
                    title="New vendor registered: Artisan Home"
                    desc="Catalog sync complete · Tier 1 onboarding"
                    time="5 min ago"
                  />
                  <ActivityItem
                    icon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#555"
                        strokeWidth="2"
                      >
                        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                        <line x1="4" y1="22" x2="4" y2="15"></line>
                      </svg>
                    }
                    statusClass="dot-yellow"
                    title="Product flagged for review: Wireless Earbuds by GadgetHub"
                    desc="Trigger: Automated trademark keyword anomaly detection"
                    time="12 min ago"
                  />
                  <ActivityItem
                    icon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#555"
                        strokeWidth="2"
                      >
                        <rect
                          x="1"
                          y="4"
                          width="22"
                          height="16"
                          rx="2"
                          ry="2"
                        ></rect>
                        <line x1="1" y1="10" x2="23" y2="10"></line>
                      </svg>
                    }
                    statusClass="dot-blue"
                    title="Withdrawal approved: $2,100 to FitLife Tech"
                    desc="Automated payout gate batch #FL-8891"
                    time="1 hour ago"
                  />
                  <ActivityItem
                    icon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#555"
                        strokeWidth="2"
                      >
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <path d="M16 10a4 4 0 0 1-8 0"></path>
                      </svg>
                    }
                    statusClass="dot-green"
                    title="New order placed: #MH-2841 · $89.99"
                    desc="Payment gateway clearance confirmed · Express delivery"
                    time="2 hours ago"
                  />
                  <ActivityItem
                    icon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#555"
                        strokeWidth="2"
                      >
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                        <line x1="12" y1="9" x2="12" y2="13"></line>
                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                      </svg>
                    }
                    statusClass="dot-red"
                    title="Store suspended: QuickShop Store"
                    desc="Reason: SLA breach rate exceeded 4.5% limit"
                    time="3 hours ago"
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

export default AdminDashboard;
