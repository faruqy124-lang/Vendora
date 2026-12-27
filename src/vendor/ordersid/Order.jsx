import React from "react";
import { useAuth } from "../../content/Auth.content";
import Header from "../../user/Components/Header/Header";
import Sidebar from "../../user/Components/SideBar/Sidebar ";
import OrdersVendor from "../components/Orders.vendor";
import { useOrders } from "../../Hooks/UseOrder"; // adjust the path
import { getVendorOrders } from "../../Hooks/Order.hook"; // adjust the path
import "../Pages/venDashboard/VendorDasboard.css";

export const Ordervend = () => {
  const { user } = useAuth();
  const { orders, loading, error, refresh, replaceOrder } = useOrders(getVendorOrders);

  return (
    <>
      <Header />
      <Sidebar role={user?.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            <OrdersVendor
              orders={orders}
              loading={loading}
              error={error}
              onRetry={refresh}
              replaceOrder={replaceOrder}
            />
          </div>
        </main>
      </section>
    </>
  );
};
