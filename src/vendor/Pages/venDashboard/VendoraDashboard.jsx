import Sidebar from "../../../user/Components/SideBar/Sidebar ";
import Header from "../../../user/Components/Header/Header";
import { useAuth } from "../../../content/Auth.content";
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
  ArrowUp,
  Minus,
  MoreVertical,
  ChevronDown,
  ArrowRight,
  Truck,
} from "lucide-react";
import useProducts from "../../Hooks/GetProduct";

// --- Reusable Icon Badge Component ---
const IconBadge = ({ icon: Icon, colorClass, title }) => (
  <span className={`vd-icon-badge ${colorClass}`} title={title}>
    <Icon size={16} aria-hidden="true" />
  </span>
);

const VendoraDashboard = () => {
  const { user } = useAuth();

  const { products, setProducts } = useProducts();
  const total = products.reduce(
    (sum, product) => sum + Number(product.price) * Number(product.stock || 0),
    0,
  );

  return (
    <>
      <title>Vendora - Dashboard</title>
      <Header />
      <Sidebar role={user.role} />

      <section className="content-section">
        <main className="main-wrapper">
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
                      <span className="vd-badge-verified">Tier 1 Verified</span>
                    </div>
                    <p className="vd-body-md vd-text-muted vd-mt-xs">
                      Your sales, stock and orders at a glance.
                    </p>
                  </div>
                  <div className="vd-top-actions">
                    <button className="vd-btn-outline">
                      <Download size={16} />
                      <span>Statement</span>
                    </button>
                    <button className="vd-btn-primary">
                      <CreditCard size={16} />
                      <span>Withdraw</span>
                    </button>
                  </div>
                </div>

                {/* Row 1: 6 Stat Cards Grid */}
                <div className="vd-stats-grid">
                  {/* Stat 1: Total revenue */}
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
                      <div className="vd-headline-lg">$48,290</div>
                      <div className="vd-stat-trend vd-trend-positive">
                        <ArrowUp size={14} />
                        <span className="vd-font-semibold">12.4%</span>
                        <span className="vd-text-muted vd-font-normal">
                          vs last cycle
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stat 2: Products uploaded */}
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
                      <div className="vd-stat-trend vd-trend-positive">
                        <ArrowUp size={14} />
                        <span className="vd-font-semibold">8.0%</span>
                        <span className="vd-text-muted vd-font-normal">
                          catalog growth
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stat 3: Inventory worth */}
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
                        ₦{Number(total).toLocaleString()}
                      </div>
                      <div className="vd-stat-trend vd-trend-neutral">
                        <Minus size={14} />
                        <span className="vd-font-semibold">0.0%</span>
                        <span className="vd-text-muted vd-font-normal">
                          flat metric
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stat 4: Flagged products */}
                  <div className="vd-stat-card">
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
                        <ArrowUp size={14} />
                        <span className="vd-font-semibold">+2</span>
                        <span className="vd-text-muted vd-font-normal">
                          policy review
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stat 5: Customers served */}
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
                      <div className="vd-headline-lg">486</div>
                      <div className="vd-stat-trend vd-trend-positive">
                        <ArrowUp size={14} />
                        <span className="vd-font-semibold">15.2%</span>
                        <span className="vd-text-muted vd-font-normal">
                          active retention
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stat 6: Pending orders */}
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
                      <div className="vd-headline-lg">7</div>
                      <div className="vd-stat-trend vd-trend-negative">
                        <ArrowUp size={14} />
                        <span className="vd-font-semibold">+1</span>
                        <span className="vd-text-muted vd-font-normal">
                          sla expiring
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 2: Analytical Visualizations */}
                <div className="vd-charts-grid">
                  {/* Left Card: Revenue SVG Chart */}
                  <div className="vd-card vd-chart-card-lg">
                    <div className="vd-card-header">
                      <div>
                        <div className="vd-title-row">
                          <span className="vd-headline-md">
                            Revenue, last 30 days
                          </span>
                          <span className="vd-badge-tag">REALTIME</span>
                        </div>
                        <p className="vd-body-sm vd-text-muted">
                          Gross aggregate volume across multi-channel
                          fulfillment
                        </p>
                      </div>
                      <div className="vd-select-wrapper">
                        <select className="vd-select">
                          <option>Last 30 days</option>
                          <option>Last 14 days</option>
                          <option>Current quarter</option>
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
                        <line
                          stroke="#eeeeee"
                          strokeDasharray="3,3"
                          strokeWidth="1"
                          x1="0"
                          x2="680"
                          y1="0"
                          y2="0"
                        ></line>
                        <line
                          stroke="#eeeeee"
                          strokeDasharray="3,3"
                          strokeWidth="1"
                          x1="0"
                          x2="680"
                          y1="50"
                          y2="50"
                        ></line>
                        <line
                          stroke="#eeeeee"
                          strokeDasharray="3,3"
                          strokeWidth="1"
                          x1="0"
                          x2="680"
                          y1="100"
                          y2="100"
                        ></line>
                        <line
                          stroke="#eeeeee"
                          strokeWidth="1"
                          x1="0"
                          x2="680"
                          y1="150"
                          y2="150"
                        ></line>
                        <path
                          d="M 0,140 Q 60,110 120,125 T 240,85 T 360,95 T 480,45 T 600,60 T 680,20 L 680,150 L 0,150 Z"
                          fill="url(#revGrad)"
                        ></path>
                        <path
                          d="M 0,140 Q 60,110 120,125 T 240,85 T 360,95 T 480,45 T 600,60 T 680,20"
                          fill="none"
                          stroke="#4F46E5"
                          strokeLinecap="round"
                          strokeWidth="2.5"
                        ></path>
                        <circle
                          cx="240"
                          cy="85"
                          fill="#ffffff"
                          r="4"
                          stroke="#4F46E5"
                          strokeWidth="2"
                        ></circle>
                        <circle
                          cx="480"
                          cy="45"
                          fill="#ffffff"
                          r="4"
                          stroke="#4F46E5"
                          strokeWidth="2"
                        ></circle>
                        <circle cx="680" cy="20" fill="#4F46E5" r="5"></circle>
                      </svg>
                      <div className="vd-chart-x-axis">
                        <span>Oct 01</span>
                        <span>Oct 08</span>
                        <span>Oct 15</span>
                        <span>Oct 22</span>
                        <span>Oct 29</span>
                      </div>
                    </div>

                    <div className="vd-chart-footer">
                      <div className="vd-chart-legend">
                        <div className="vd-legend-item">
                          <span className="vd-dot vd-dot-primary"></span>
                          <span className="vd-label-sm">
                            Peak Daily: $3,210.45
                          </span>
                        </div>
                        <div className="vd-legend-item">
                          <span className="vd-dot vd-dot-secondary"></span>
                          <span className="vd-label-sm vd-text-muted">
                            Avg Ticket: $84.20
                          </span>
                        </div>
                      </div>
                      <span className="vd-link-text">Export telemetry CSV</span>
                    </div>
                  </div>

                  {/* Right Card: Order status donut chart */}
                  <div className="vd-card vd-chart-card-sm">
                    <div className="vd-card-header-simple">
                      <span className="vd-headline-md">Order status</span>
                      <button className="vd-icon-btn">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                    <div className="vd-donut-wrapper">
                      <svg className="vd-donut-svg" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="38"
                          stroke="#eeeeee"
                          strokeWidth="12"
                        ></circle>
                        <circle
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="38"
                          stroke="#059669"
                          strokeDasharray="143.25 238.76"
                          strokeDashoffset="0"
                          strokeWidth="12"
                        ></circle>
                        <circle
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="38"
                          stroke="#2563EB"
                          strokeDasharray="59.69 238.76"
                          strokeDashoffset="-143.25"
                          strokeWidth="12"
                        ></circle>
                        <circle
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="38"
                          stroke="#D97706"
                          strokeDasharray="35.81 238.76"
                          strokeDashoffset="-202.94"
                          strokeWidth="12"
                        ></circle>
                      </svg>
                      <div className="vd-donut-center">
                        <span className="vd-donut-value">1,248</span>
                        <span className="vd-donut-label">Total units</span>
                      </div>
                    </div>
                    <div className="vd-donut-legend">
                      <div className="vd-legend-row">
                        <div className="vd-legend-left">
                          <span className="vd-dot vd-dot-green"></span>
                          <span className="vd-body-md">Delivered</span>
                        </div>
                        <div className="vd-legend-right">
                          <span className="vd-mono-sm vd-text-muted">
                            749 units
                          </span>
                          <span className="vd-legend-pct">60%</span>
                        </div>
                      </div>
                      <div className="vd-legend-row">
                        <div className="vd-legend-left">
                          <span className="vd-dot vd-dot-blue"></span>
                          <span className="vd-body-md">Shipped</span>
                        </div>
                        <div className="vd-legend-right">
                          <span className="vd-mono-sm vd-text-muted">
                            312 units
                          </span>
                          <span className="vd-legend-pct">25%</span>
                        </div>
                      </div>
                      <div className="vd-legend-row">
                        <div className="vd-legend-left">
                          <span className="vd-dot vd-dot-orange"></span>
                          <span className="vd-body-md">Pending</span>
                        </div>
                        <div className="vd-legend-right">
                          <span className="vd-mono-sm vd-text-muted">
                            187 units
                          </span>
                          <span className="vd-legend-pct">15%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 3: Recent Orders Table Card */}
                <div className="vd-card vd-table-card">
                  <div className="vd-table-header">
                    <div>
                      <span className="vd-headline-md">Recent orders</span>
                      <p className="vd-body-sm vd-text-muted vd-mt-xs">
                        Live transaction log across multi-vendor logistics
                        routes
                      </p>
                    </div>
                    <a
                      className="vd-link-text vd-font-semibold vd-flex-align-center vd-gap-xs"
                      href="#"
                    >
                      View all
                      <ArrowRight size={16} />
                    </a>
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
                        <tr>
                          <td className="vd-order-id">#MH-2841</td>
                          <td>
                            <div className="vd-customer-cell">
                              <div className="vd-avatar vd-avatar-blue">AJ</div>
                              <span className="vd-font-medium">
                                Alex Johnson
                              </span>
                            </div>
                          </td>
                          <td className="vd-text-muted">Wireless Headphones</td>
                          <td className="vd-text-right vd-font-medium">
                            $89.99
                          </td>
                          <td>
                            <span className="vd-status-badge vd-status-shipped">
                              <span className="vd-dot vd-dot-blue"></span>
                              Shipped
                            </span>
                          </td>
                          <td className="vd-text-right">
                            <a className="vd-link-text" href="#">
                              View
                            </a>
                          </td>
                        </tr>
                        <tr>
                          <td className="vd-order-id">#MH-2840</td>
                          <td>
                            <div className="vd-customer-cell">
                              <div className="vd-avatar vd-avatar-purple">
                                MG
                              </div>
                              <span className="vd-font-medium">
                                Maria Garcia
                              </span>
                            </div>
                          </td>
                          <td className="vd-text-muted">Running Shoes</td>
                          <td className="vd-text-right vd-font-medium">
                            $129.00
                          </td>
                          <td>
                            <span className="vd-status-badge vd-status-delivered">
                              <span className="vd-dot vd-dot-green"></span>
                              Delivered
                            </span>
                          </td>
                          <td className="vd-text-right">
                            <a className="vd-link-text" href="#">
                              View
                            </a>
                          </td>
                        </tr>
                        <tr>
                          <td className="vd-order-id">#MH-2839</td>
                          <td>
                            <div className="vd-customer-cell">
                              <div className="vd-avatar vd-avatar-teal">DC</div>
                              <span className="vd-font-medium">David Chen</span>
                            </div>
                          </td>
                          <td className="vd-text-muted">Smart Watch</td>
                          <td className="vd-text-right vd-font-medium">
                            $199.00
                          </td>
                          <td>
                            <span className="vd-status-badge vd-status-pending">
                              <span className="vd-dot vd-dot-orange"></span>
                              Pending
                            </span>
                          </td>
                          <td className="vd-text-right">
                            <button className="vd-btn-ship">
                              <Truck size={14} />
                              Ship
                            </button>
                          </td>
                        </tr>
                        <tr>
                          <td className="vd-order-id">#MH-2838</td>
                          <td>
                            <div className="vd-customer-cell">
                              <div className="vd-avatar vd-avatar-green">
                                SK
                              </div>
                              <span className="vd-font-medium">Sarah Kim</span>
                            </div>
                          </td>
                          <td className="vd-text-muted">Yoga Mat</td>
                          <td className="vd-text-right vd-font-medium">
                            $29.00
                          </td>
                          <td>
                            <span className="vd-status-badge vd-status-delivered">
                              <span className="vd-dot vd-dot-green"></span>
                              Delivered
                            </span>
                          </td>
                          <td className="vd-text-right">
                            <a className="vd-link-text" href="#">
                              View
                            </a>
                          </td>
                        </tr>
                        <tr>
                          <td className="vd-order-id">#MH-2837</td>
                          <td>
                            <div className="vd-customer-cell">
                              <div className="vd-avatar vd-avatar-gray">JO</div>
                              <span className="vd-font-medium">James Obi</span>
                            </div>
                          </td>
                          <td className="vd-text-muted">Desk Lamp</td>
                          <td className="vd-text-right vd-font-medium">
                            $49.00
                          </td>
                          <td>
                            <span className="vd-status-badge vd-status-shipped">
                              <span className="vd-dot vd-dot-blue"></span>
                              Shipped
                            </span>
                          </td>
                          <td className="vd-text-right">
                            <a className="vd-link-text" href="#">
                              View
                            </a>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="vd-table-footer">
                    <span className="vd-mono-sm">
                      Showing 5 of 1,248 fulfilled orders
                    </span>
                    <div className="vd-pagination">
                      <button className="vd-page-btn" disabled>
                        <FaLessThan size={12} />
                      </button>
                      <span className="vd-page-current">1</span>
                      <button className="vd-page-btn">
                        <FaGreaterThan size={12} />
                      </button>
                    </div>
                  </div>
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
