import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import useProducts from "../../../Hooks/GetProduct";
import "./AdminProducts.css";

const vendorName = (vendor) => {
  if (!vendor || typeof vendor !== "object") return "Vendor unavailable";
  return (
    vendor.businessName ||
    [vendor.firstName, vendor.lastName].filter(Boolean).join(" ") ||
    "Vendor name unavailable"
  );
};

const formatPrice = (price) =>
  `₦${Number(price || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const AdminProducts = () => {
  const { products, loading, error } = useProducts("/products/getProduct");
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      [product.name, product.sku, product.category, vendorName(product.vendor)]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [products, search]);

  return (
    <section className="admin-products">
      <header className="admin-products__heading">
        <div>
          <h1>Products</h1>
          <p>Browse products currently available in the VENDORA marketplace.</p>
        </div>
        <span className="admin-products__count">
          {loading ? "Loading…" : `${products.length} products`}
        </span>
      </header>

      <label className="admin-products__search">
        <Search size={17} aria-hidden="true" />
        <span className="admin-products__sr-only">Search products</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by product, SKU, category, or vendor"
        />
      </label>

      {loading ? (
        <p className="admin-products__state" role="status">Loading products…</p>
      ) : error ? (
        <p className="admin-products__state admin-products__state--error" role="alert">{error}</p>
      ) : products.length === 0 ? (
        <p className="admin-products__state">No products are currently available.</p>
      ) : filteredProducts.length === 0 ? (
        <p className="admin-products__state">No products match your search.</p>
      ) : (
        <div className="admin-products__table-wrap">
          <table className="admin-products__table">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">SKU</th>
                <th scope="col">Vendor</th>
                <th scope="col">Category</th>
                <th scope="col">Price</th>
                <th scope="col">Stock</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="admin-products__product-cell">
                      {product.images?.[0]?.url ? (
                        <img src={product.images[0].url} alt="" />
                      ) : (
                        <span className="admin-products__image-placeholder" aria-hidden="true" />
                      )}
                      <span>{product.name || "Product name unavailable"}</span>
                    </div>
                  </td>
                  <td>{product.sku || "N/A"}</td>
                  <td>{vendorName(product.vendor)}</td>
                  <td>{product.category || "N/A"}</td>
                  <td className="admin-products__price">{formatPrice(product.price)}</td>
                  <td>{Number(product.stock) || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AdminProducts;
