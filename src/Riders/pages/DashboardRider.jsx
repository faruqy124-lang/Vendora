import { useAuth } from "../../content/Auth.content";
import Header from "../../user/Components/Header/Header";
import Sidebar from "../../user/Components/SideBar/Sidebar ";

export const DashboardRider = () => {
  const { user } = useAuth();
  return (
    <>
      <Header />
      <Sidebar role={user.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container"></div>
        </main>
      </section>
    </>
  );
};
