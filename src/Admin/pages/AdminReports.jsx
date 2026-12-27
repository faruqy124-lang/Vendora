import ProductEarnings from "../components/ProductEarnings";
import "./AdminDashboard.css";

const AdminReports = () => (
  <div className="dashboard-content admin-reports-content">
    <div className="page-header">
      <div className="header-left">
        <h1>Reports</h1>
        <p className="subtitle">Paid product sales and earnings</p>
      </div>
    </div>
    <ProductEarnings />
  </div>
);

export default AdminReports;
