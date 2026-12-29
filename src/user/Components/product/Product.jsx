import { useCallback, useEffect, useState } from "react";
import "./Product.css";
import api from "../../../services/Api";
import { useNavigate } from "react-router-dom";
import useProducts from "../../../Hooks/GetProduct";
import ClassicLoader from "../../../components/Animation";
import { FaHeart, FaSearch } from "react-icons/fa";
import { Heart, Search, Verified } from "lucide-react";
import { useCart } from "../../../Hooks/Cart.setting";
import {
  publishDataChange,
  subscribeDataChanges,
} from "../../../services/DataSync";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../../../Hooks/Wishlist.hook";
import {
  getApiErrorMessage,
  useToast,
} from "../../../components/ToastNotifications";

export const Product = () => {
  const [loading, setLoading] = useState(true);
  // 1. Create a state to hold the array of products
  const [products, setProducts] = useState([]);
  // 2. Track which product IDs have been added to cart
  const [addedIds, setAddedIds] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(() => new Set());
  const [wishlistPendingIds, setWishlistPendingIds] = useState(() => new Set());
  const showToast = useToast();
  const [search, setsearch] = useState("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/products/getProduct");
      setProducts(res.data.data);
    } catch (error) {
      console.log(error.response?.status ?? error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(); // first load
    return subscribeDataChanges("products", fetchProducts);
  }, [fetchProducts]);

  const fetchWishlist = useCallback(async () => {
    try {
      const wishlist = await getWishlist();
      setWishlistIds(
        new Set(
          wishlist
            .map((entry) => entry.product?._id || entry.product)
            .filter(Boolean)
            .map(String),
        ),
      );
    } catch (error) {
      console.error(
        "Wishlist fetch failed:",
        error.response?.data || error.message,
      );
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
    return subscribeDataChanges("wishlist", fetchWishlist);
  }, [fetchWishlist]);

  const navigate = useNavigate();

  const { addToCart, cartItems } = useCart();

  const toggleWishlist = async (product) => {
    const productId = String(product._id);
    if (wishlistPendingIds.has(productId)) return;

    setWishlistPendingIds((current) => new Set(current).add(productId));
    const isFavorite = wishlistIds.has(productId);
    try {
      if (isFavorite) {
        await removeFromWishlist(productId);
        setWishlistIds((current) => {
          const next = new Set(current);
          next.delete(productId);
          return next;
        });
        showToast("Removed from your wishlist", "info", {
          product: { name: product.name, image: product.images?.[0]?.url },
        });
      } else {
        await addToWishlist(productId);
        setWishlistIds((current) => new Set(current).add(productId));
        showToast("Added to your wishlist", "success", {
          product: { name: product.name, image: product.images?.[0]?.url },
        });
      }
      publishDataChange("wishlist");
    } catch (error) {
      showToast(getApiErrorMessage(error), "error");
    } finally {
      setWishlistPendingIds((current) => {
        const next = new Set(current);
        next.delete(productId);
        return next;
      });
    }
  };

  const handleAddOrGo = async (productId) => {
    if (addedIds.includes(productId)) {
      navigate("/cart");
      return;
    }
    await addToCart(productId, 1);
    setAddedIds((prev) => [...prev, productId]);
  };

  const filteredProducts = products.filter((product) => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return true;

    return (
      product.name?.toLowerCase().includes(searchValue) ||
      product.description?.toLowerCase().includes(searchValue) ||
      product.sku?.toLowerCase().includes(searchValue)
    );
  });
  console.log(filteredProducts);

  return (
    <>
      <div className="vs-page">
        <section id="vs-catalog" className="vs-catalog">
          <div className="vs-card vs-catalog__controls">
            <div className="vs-tabs">
              <button className="vs-tab is-active">All Products</button>
              <button className="vs-tab">Audio &amp; Acoustics</button>
              <button className="vs-tab">Peripherals &amp; Cables</button>
              <button className="vs-tab">Smart Wearables</button>
              <button className="vs-tab">Sale &amp; Bundles</button>
            </div>

            <div className="vs-toolbar">
              <div className="vs-search">
                <span className="material-symbols-outlined vs-search__icon">
                  {<FaSearch />}
                </span>
                <input
                  className="vs-search__input"
                  placeholder="Search products in TechNova Store..."
                  value={search}
                  onChange={(e) => setsearch(e.target.value)}
                />
              </div>

              <div className="vs-sort">
                <span className="vs-sort__label">
                  <span className="material-symbols-outlined"></span> Sort:
                </span>
                <select className="vs-sort__select">
                  <option>Featured</option>
                  <option>Best Selling</option>
                  <option>Price: Low → High</option>
                  <option>Price: High → Low</option>
                  <option>Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          <div className="vs-grid" style={{ marginBottom: "1.5rem" }}>
            {/* 3. Map over the 'products' state, not the component name */}
            {loading ? (
              <div className="vs-loader-cell">
                <ClassicLoader size={44} />
              </div>
            ) : products.length === 0 ? (
              <p className="No-product">No products yet</p>
            ) : filteredProducts.length === 0 ? (
             <p className="vendor-directory__state">No product match your search.</p>) : (
             filteredProducts.map((product) => {
                const isAdded = addedIds.includes(product._id);
                const stock = Number(product.stock ?? 0);
                return (
                  <article className="vs-product" key={product._id}>
                    <div className="vs-product__image-wrap">
                      <img
                        className="vs-product__image"
                        src={product.images?.[0]?.url}
                        alt={product.name}
                        onClick={() =>
                          navigate(`/dashboard/product-preview/${product._id}`)
                        }
                      />
                      <button
                        type="button"
                        className={`vs-product__escrow${wishlistIds.has(String(product._id)) ? " is-favorited" : ""}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleWishlist(product);
                        }}
                        disabled={wishlistPendingIds.has(String(product._id))}
                        aria-label={`${wishlistIds.has(String(product._id)) ? "Remove" : "Add"} ${product.name} ${wishlistIds.has(String(product._id)) ? "from" : "to"} wishlist`}
                        aria-pressed={wishlistIds.has(String(product._id))}
                      >
                        <Heart
                          size={18}
                          fill={
                            wishlistIds.has(String(product._id))
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    </div>

                    <div className="vs-product__body">
                      <div className="vs-product__meta">
                        {/* 4. Replace hardcoded SKU */}
                        <span className="vs-mono-small">
                          SKU: {product.sku}
                        </span>
                      </div>

                      {/* 5. Replace hardcoded Title and Description */}
                      <h3 className="vs-product__title">{product.name}</h3>
                      <p className="vs-product__desc">{product.description}</p>
                      <p className="vs-product__stock">
                        <span className="vs-dot"></span>
                        <span className="vs-product__stock-label">
                          {stock === 0
                            ? "Out of Stock"
                            : stock <= 5
                              ? `Only ${stock} left`
                              : "In Stock"}
                        </span>
                      </p>
                    </div>

                    <div className="vs-product__footer">
                      <div className="vs-product__price-row">
                        <div className="vs-product__price">
                          {/* 6. Replace hardcoded price */}
                          <strong>₦{product.price}</strong>
                        </div>
                      </div>
                      <button
                        className=" vs-btn vs-btn--primary vs-btn--block"
                        onClick={() => handleAddOrGo(product._id)}
                        style={
                          isAdded
                            ? {
                                backgroundColor: "#16a34a",
                                borderColor: "#16a34a",
                                color: "#fff",
                              }
                            : undefined
                        }
                      >
                        <svg
                          style={{ width: 16, height: 16 }}
                          viewBox="0 0 448 512"
                          fill="currentColor"
                        >
                          <path d="M160 112c0-35.3 28.7-64 64-64s64 28.7 64 64v48H160V112zm-48 48H48c-26.5 0-48 21.5-48 48V416c0 53 43 96 96 96H352c53 0 96-43 96-96V208c0-26.5-21.5-48-48-48H336V112C336 50.1 285.9 0 224 0S112 50.1 112 112v48zm24 48a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm152 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0z" />
                        </svg>
                        {isAdded ? "Go to Cart" : "Add to Cart"}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* {cartItems?.length > 0 && (
          <div className="vs-toast is-visible">
            <span className="material-symbols-outlined vs-primary">
              {<Verified />}
            </span>
            <div>
              <strong>Added to cart</strong>
              {cartItems.map((item) => (
                <p key={item.product._id}>
                  {item.product.name} × {item.quantity}
                </p>
              ))}
            </div>
          </div>
        )} */}
      </div>
    </>
  );
};
