import { Outlet } from "react-router-dom";
import Header from "../../user/Components/Header/Header";
import Sidebar from "../../user/Components/SideBar/Sidebar ";
import { useAuth } from "../../content/Auth.content";

const AdminLayout = () => {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <Sidebar role={user?.role || "admin"} />
      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </section>
    </>
  );
};

export default AdminLayout;
