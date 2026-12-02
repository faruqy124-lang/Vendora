import { useAuth } from "../../content/Auth.content";
import Header from "../../user/Components/Header/Header";
import Sidebar from "../../user/Components/SideBar/Sidebar ";

export const DashboardRider = () => {
  const { user } = useAuth();
  return (
    <>
      <Header />
      <Sidebar role={user.role} />

      <section className="">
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
          ></div>
        </main>
      </section>
    </>
  );
};
