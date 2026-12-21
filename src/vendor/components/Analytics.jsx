import React, { useMemo } from "react";
import { MoreVertical } from "lucide-react";

const CIRCUMFERENCE = 238.76; // 2 * PI * 38

// backend returns only this vendor's items
const orderEarnings = (order) =>
  order.items.reduce((s, i) => s + (i.itemStatus === "cancelled" ? 0 : i.price * i.quantity), 0);

const hasActiveItems = (order) => order.items.some((item) => item.itemStatus !== "cancelled");

export const Analytics = ({ orders = [] }) => {
  // ---------- Stats ----------
  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== "cancelled" && hasActiveItems(o));
    const pending = active.filter((o) => o.status === "processing").length;
    const delivered = active.filter((o) => o.status === "delivered").length;
    const shipped = active.filter(
      (o) => o.status === "shipped" || o.status === "out_for_delivery",
    ).length;

    return {
      revenue: active.reduce((s, o) => s + orderEarnings(o), 0),
      pending,
      delivered,
      shipped,
      total: delivered + shipped + pending,
    };
  }, [orders]);

  // ---------- Donut segments ----------
  const donut = useMemo(() => {
    const parts = [
      {
        key: "delivered",
        color: "#059669",
        dot: "vd-dot-green",
        label: "Delivered",
        n: stats.delivered,
      },
      {
        key: "shipped",
        color: "#2563EB",
        dot: "vd-dot-blue",
        label: "Shipped",
        n: stats.shipped,
      },
      {
        key: "pending",
        color: "#D97706",
        dot: "vd-dot-orange",
        label: "Pending",
        n: stats.pending,
      },
    ];
    let offset = 0;
    return parts.map((p) => {
      const pct = stats.total ? p.n / stats.total : 0;
      const seg = { ...p, pct, dash: pct * CIRCUMFERENCE, offset: -offset };
      offset += pct * CIRCUMFERENCE;
      return seg;
    });
  }, [stats]);

  return (
    <div className="vd-card vd-chart-card-sm">
      <div className="vd-card-header-simple">
        <span className="vd-headline-md">Order status</span>
      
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
          {donut.map((seg) =>
            seg.n > 0 ? (
              <circle
                key={seg.key}
                cx="50"
                cy="50"
                fill="transparent"
                r="38"
                stroke={seg.color}
                strokeDasharray={`${seg.dash} ${CIRCUMFERENCE}`}
                strokeDashoffset={seg.offset}
                strokeWidth="12"
              ></circle>
            ) : null,
          )}
        </svg>
        <div className="vd-donut-center">
          <span className="vd-donut-value">{stats.total}</span>
          <span className="vd-donut-label">Total orders</span>
        </div>
      </div>

      <div className="vd-donut-legend">
        {donut.map((seg) => (
          <div className="vd-legend-row" key={seg.key}>
            <div className="vd-legend-left">
              <span className={`vd-dot ${seg.dot}`}></span>
              <span className="vd-body-md">{seg.label}</span>
            </div>
            <div className="vd-legend-right">
              <span className="vd-mono-sm vd-text-muted">
                {seg.n} orders
              </span>
              <span className="vd-legend-pct">
                {Math.round(seg.pct * 100)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Analytics;
