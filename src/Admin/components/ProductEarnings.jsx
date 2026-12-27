import { useCallback, useEffect, useState } from "react";
import api from "../../services/Api";
import { subscribeDataChanges } from "../../services/DataSync";

const formatNaira = (amount) =>
  `₦${Number(amount || 0).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

const ProductEarnings = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const response = await api.get("/orders/admin/product-earnings");
      setProducts(Array.isArray(response.data?.data) ? response.data.data : []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load product earnings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(refresh, 0);
    const unsubscribe = subscribeDataChanges("orders", refresh);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, 30_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      unsubscribe();
      window.clearTimeout(initialLoad);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return (
    <section className="panel product-earnings-panel">
      <div className="panel-header">
        <div>
          <h2>Product earnings</h2>
          <p className="subtitle">Paid product sales, less cancelled items</p>
        </div>
      </div>
      <div className="product-earnings-scroll">
        <table className="product-earnings-table">
          <thead>
            <tr><th>Product</th><th>Vendor</th><th>Units sold</th><th>Earnings</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="product-earnings-empty" colSpan="4">Loading product earnings…</td></tr>
            ) : error ? (
              <tr><td className="product-earnings-empty" colSpan="4">{error}</td></tr>
            ) : products.length === 0 ? (
              <tr><td className="product-earnings-empty" colSpan="4">No paid product sales yet.</td></tr>
            ) : products.map((product) => (
              <tr key={product.id}>
                <td className="product-earnings-name">
                  <span className="product-earnings-product">
                    {product.image && <img src={product.image} alt="" loading="lazy" />}
                    {product.name}
                  </span>
                </td>
                <td>{product.vendor}</td>
                <td>{Number(product.unitsSold || 0).toLocaleString()}</td>
                <td className="product-earnings-amount">{formatNaira(product.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ProductEarnings;
