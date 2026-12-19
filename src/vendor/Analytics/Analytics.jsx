import React from "react";
import { useAuth } from "../../content/Auth.content";

import { useOrders } from "../../Hooks/UseOrder"; // adjust the path
import { getVendorOrders } from "../../Hooks/Order.hook"; // adjust the path
import Analytics from "../components/Analytics";
import Header from "../../user/Components/Header/Header";
import Sidebar from "../../user/Components/SideBar/Sidebar ";

export const AnalyticsPage = () => {
  const { user } = useAuth();
  const { orders } = useOrders(getVendorOrders);

  return (
    <>
      <Header />
      <Sidebar role={user?.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            <Analytics orders={orders} />
          </div>
        </main>
      </section>
    </>
  );
};
