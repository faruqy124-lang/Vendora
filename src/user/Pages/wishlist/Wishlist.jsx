import { useCallback, useEffect, useMemo, useState } from "react";
import { Heart, ShoppingBag, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  publishDataChange,
  subscribeDataChanges,
} from "../../../services/DataSync";
import { getWishlist, removeFromWishlist } from "../../../Hooks/Wishlist.hook";
import { useCart } from "../../../Hooks/Cart.setting";
import {
  getApiErrorMessage,
  useToast,
} from "../../../components/ToastNotifications";
import { useAuth } from "../../../content/Auth.content";
import Sidebar from "../../Components/SideBar/Sidebar ";
import Header from "../../Components/Header/Header";
import "./Wishlist.css";

const formatPrice = (price) =>
  `₦${Number(price || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const vendorName = (vendor) =>
  vendor?.businessName ||
  [vendor?.firstName, vendor?.lastName].filter(Boolean).join(" ") ||
  "Vendor unavailable";

const Wishlist = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("recent");
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [addingIds, setAddingIds] = useState(() => new Set());
  const [addedIds, setAddedIds] = useState(() => new Set());
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const showToast = useToast();
  const { user } = useAuth();

  const loadWishlist = useCallback(async () => {
    setError("");
    try {
      setEntries(await getWishlist());
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
    return subscribeDataChanges("wishlist", loadWishlist);
  }, [loadWishlist]);

  const savedProducts = useMemo(
    () =>
      entries
        .filter((entry) => entry.product)
        .map((entry) => ({ ...entry.product, savedAt: entry.addedAt })),
    [entries],
  );

  const inStockCount = savedProducts.filter(
    (product) =>
      product.status === "published" &&
      Number(product.stock) > 0 &&
      !product.deletedAt,
  ).length;

  const visibleProducts = useMemo(() => {
    const result =
      filter === "in-stock"
        ? savedProducts.filter(
            (product) =>
              product.status === "published" &&
              Number(product.stock) > 0 &&
              !product.deletedAt,
          )
        : [...savedProducts];

    return result.sort((a, b) => {
      if (sort === "price-low") return Number(a.price) - Number(b.price);
      if (sort === "price-high") return Number(b.price) - Number(a.price);
      return new Date(b.savedAt || 0) - new Date(a.savedAt || 0);
    });
  }, [filter, savedProducts, sort]);

  const removeProduct = async (product) => {
    const id = String(product._id);
    if (pendingIds.has(id)) return;
    setPendingIds((current) => new Set(current).add(id));
    try {
      await removeFromWishlist(id);
      setEntries((current) =>
        current.filter((entry) => String(entry.product?._id) !== id),
      );
      publishDataChange("wishlist");
      showToast("Removed from your wishlist", "info", {
        product: { name: product.name, image: product.images?.[0]?.url },
      });
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), "error");
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };

  const moveToCart = async (product) => {
    const id = String(product._id);
    if (addedIds.has(id)) {
      navigate("/cart");
      return;
    }
    if (addingIds.has(id)) return;

    setAddingIds((current) => new Set(current).add(id));
    const result = await addToCart(product._id, 1);
    if (!result?.ok) {
      showToast(
        result?.message || "Unable to add this product to your cart.",
        "error",
      );
      setAddingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      return;
    }
    setAddingIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    setAddedIds((current) => new Set(current).add(id));
  };

  const retryLoad = () => {
    setLoading(true);
    loadWishlist();
  };

  return (
    <>
      <Header />
      <Sidebar role={user?.role || "user"} />
      <section className="content-section wishlist-page">
        <main className="main-wrapper">
          <div className="container">
            <section className="wishlist-page__content">
              <header className="wishlist-page__header">
                <div className="wishlist-page__heading-copy">
                  <span className="wishlist-page__eyebrow">
                    YOUR COLLECTION
                  </span>
                  <h1>My Wishlist</h1>
                  <p>Your saved products, all in one place.</p>
                </div>
                <div className="wishlist-page__saved-count" aria-live="polite">
                  <Heart size={17} aria-hidden="true" />
                  <span>
                    <strong>{savedProducts.length}</strong> saved{" "}
                    {savedProducts.length === 1 ? "item" : "items"}
                  </span>
                </div>
              </header>

              {!loading && !error && savedProducts.length > 0 && (
                <div className="wishlist-page__toolbar">
                  <div
                    className="wishlist-page__filters"
                    aria-label="Filter wishlist products"
                  >
                    <button
                      type="button"
                      className={`wishlist-page__filter${filter === "all" ? " is-active" : ""}`}
                      onClick={() => setFilter("all")}
                    >
                      All products <span>{savedProducts.length}</span>
                    </button>
                    <button
                      type="button"
                      className={`wishlist-page__filter${filter === "in-stock" ? " is-active" : ""}`}
                      onClick={() => setFilter("in-stock")}
                    >
                      In stock <span>{inStockCount}</span>
                    </button>
                  </div>
                  <div className="wishlist-page__tools">
                    <label className="wishlist-page__sort">
                      <span>Sort</span>
                      <select
                        value={sort}
                        onChange={(event) => setSort(event.target.value)}
                      >
                        <option value="recent">Recently added</option>
                        <option value="price-low">Price: low to high</option>
                        <option value="price-high">Price: high to low</option>
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="wishlist-page__state" role="status">
                  <span className="wishlist-page__spinner" aria-hidden="true" />
                  <strong>Loading your wishlist</strong>
                  <span>Your saved products will be here in a moment.</span>
                </div>
              ) : error ? (
                <div
                  className="wishlist-page__state wishlist-page__state--error"
                  role="alert"
                >
                  <strong>We couldn’t load your wishlist</strong>
                  <span>{error}</span>
                  <button type="button" onClick={retryLoad}>
                    Try again
                  </button>
                </div>
              ) : savedProducts.length === 0 ? (
                <div className="wishlist-page__empty">
                  <div className="wishlist-page__empty-art" aria-hidden="true">
                    <span className="wishlist-page__empty-orbit wishlist-page__empty-orbit--one" />
                    <span className="wishlist-page__empty-orbit wishlist-page__empty-orbit--two" />
                    <span className="wishlist-page__empty-heart">
                      <Heart size={42} strokeWidth={1.7} />
                    </span>
                  </div>
                  <h2>Your wishlist is empty</h2>
                  <p>
                    Save products you love and find them here whenever you’re
                    ready.
                  </p>
                  <Link className="wishlist-page__browse" to="/dashboard">
                    <ShoppingBag size={17} /> Browse Products
                  </Link>
                </div>
              ) : visibleProducts.length === 0 ? (
                <div className="wishlist-page__no-results">
                  <Heart size={22} aria-hidden="true" />
                  <p>No saved products are currently in stock.</p>
                  <button type="button" onClick={() => setFilter("all")}>
                    View all saved products
                  </button>
                </div>
              ) : (
                <div className="wishlist-page__grid">
                  {visibleProducts.map((product) => {
                    const inStock =
                      product.status === "published" &&
                      Number(product.stock) > 0 &&
                      !product.deletedAt;
                    return (
                      <article className="wishlist-product" key={product._id}>
                        <div className="wishlist-product__image-wrap">
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.name || "Saved product"}
                            />
                          ) : (
                            <div
                              className="wishlist-product__image-fallback"
                              aria-hidden="true"
                            >
                              <ShoppingBag size={28} />
                            </div>
                          )}
                          <button
                            type="button"
                            className="wishlist-product__remove"
                            onClick={() => removeProduct(product)}
                            disabled={pendingIds.has(String(product._id))}
                            aria-label={`Remove ${product.name || "product"} from wishlist`}
                            title="Remove from wishlist"
                          >
                            <Heart size={18} fill="currentColor" />
                          </button>
                        </div>
                        <div className="wishlist-product__body">
                          <span className="wishlist-product__vendor">
                            {vendorName(product.vendor)}
                          </span>
                          <h2 title={product.name}>
                            {product.name || "Product unavailable"}
                          </h2>
                          <div className="wishlist-product__price-row">
                            <strong>{formatPrice(product.price)}</strong>
                            <span
                              className={`wishlist-product__stock${inStock ? " is-available" : " is-unavailable"}`}
                            >
                              <i aria-hidden="true" />{" "}
                              {inStock ? "In stock" : "Out of stock"}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="wishlist-product__cart"
                            onClick={() => moveToCart(product)}
                            disabled={
                              !inStock || addingIds.has(String(product._id))
                            }
                          >
                            <ShoppingCart size={16} />
                            {!inStock
                              ? "Unavailable"
                              : addingIds.has(String(product._id))
                                ? "Adding..."
                                : addedIds.has(String(product._id))
                                  ? "Added to Cart"
                                  : "Add to Cart"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </main>
      </section>
    </>
  );
};

export default Wishlist;
