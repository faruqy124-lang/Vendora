import "./Dashboard.css";
import { Outlet } from "react-router-dom";
import Header from "../../Components/Header/Header";
import Sidebar from "../../Components/SideBar/Sidebar ";
import Badges from "../../Components/Badge/Badge";
import { useAuth } from "../../../content/Auth.content";
import  { Product } from "../../Components/product/Product";

const Dashboard = () => {
  const { user } = useAuth();
  return (
    <>
      <title>VENDORA — Dashboard</title>

      {<Header />}

      {<Sidebar role={user.role} />}

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container"><Outlet /></div>
        </main>
      </section>
    </>
  );
};

export const DashboardHome = () => (
  <>
    <Badges />
    <section><Product /></section>
  </>
);

export default Dashboard;
