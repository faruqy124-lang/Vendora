import React from "react";
import { useAuth } from "../../content/Auth.content";
import Header from "../../user/Components/Header/Header";
import Sidebar from "../../user/Components/SideBar/Sidebar ";
import OrdersVendor from "../components/Orders.vendor";
import { useOrders } from "../../Hooks/UseOrder"; // adjust the path
import { getVendorOrders } from "../../Hooks/Order.hook"; // adjust the path

export const Ordervend = () => {
  const { user } = useAuth();
  const { orders, loading, replaceOrder } = useOrders(getVendorOrders);

  return (
    <>
      <Header />
      <Sidebar role={user?.role} />

      <section className="content-section" style={{ padding: "1.5rem" }}>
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
            <OrdersVendor
              orders={orders}
              loading={loading}
              replaceOrder={replaceOrder}
            />
          </div>
        </main>
      </section>
    </>
  );
};