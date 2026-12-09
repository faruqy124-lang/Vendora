import "./Dashboard.css";
import Header from "../../Components/Header/Header";
import Sidebar from "../../Components/SideBar/Sidebar ";
import Badges from "../../Components/Badge/Badge";
import { useAuth } from "../../../content/Auth.content";
import  { Product } from "../../Components/product/Product";
import ProductPage from "../../Components/Preview/ProductPage";

const Dashboard = () => {
  const { user } = useAuth();
  return (
    <>
      <title>VENDORA — Dashboard</title>

      {<Header />}

      {<Sidebar role={user.role} />}

      <section className="content-section" style={{ padding: " 1.5rem" }}>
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
            {/* <!-- Hero Banner --> */}
            {<Badges />}


            {/* <!-- Product Grid --> */}
            <section>
              <div >
               {<Product />}
              </div>


            </section>
          </div>
        </main>
      </section>
    </>
  );
};

export default Dashboard;
