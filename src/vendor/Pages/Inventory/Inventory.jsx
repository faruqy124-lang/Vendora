import "./inventory.css";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, CircleAlert, Image as ImageIcon } from "lucide-react";
import ClassicLoader from "../../../components/Animation";
import useAutoDismissNotice from "../../../Hooks/useAutoDismissNotice";
import Header from "../../../user/Components/Header/Header";
import Sidebar from "../../../user/Components/SideBar/Sidebar ";
import { useAuth } from "../../../content/Auth.content";
import useProducts from "../../../Hooks/GetProduct";
import DeleteProductModal from "../Delete/Delete";

const Inventory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { products, setProducts, loading, error, publishProductsChanged } =
    useProducts();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteNotice, setDeleteNotice] = useState(null);
  const deleteNoticeTimerRef = useRef(null);

  useEffect(
    () => () => window.clearTimeout(deleteNoticeTimerRef.current),
    [],
  );

  const handleOpenDeleteModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  // 4. Function to close the modal and clear the product
  const handleCloseModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(false);
  };

  const handleDeleteSuccess = (productId) => {
    setProducts((prev) => prev.filter((p) => p._id !== productId));
    publishProductsChanged();
    setSelectedProduct(null);
    setIsModalOpen(false);
  };

  const handleDeleteState = (notice) => {
    window.clearTimeout(deleteNoticeTimerRef.current);
    setDeleteNotice({ ...notice, closing: false });
    setIsModalOpen(false);
  };

  const dismissDeleteNotice = () => {
    if (!deleteNotice || deleteNotice.closing) return;
    setDeleteNotice({ ...deleteNotice, closing: true });
    deleteNoticeTimerRef.current = window.setTimeout(
      () => setDeleteNotice(null),
      240,
    );
  };
  useAutoDismissNotice(deleteNotice, dismissDeleteNotice);

  return (
    <>
      <title>VENDORA — Inventory</title>
      <Header />
      <Sidebar role={user?.role} />

      {deleteNotice && (
        <aside
          className={`inventory-delete-notice inventory-delete-notice--${deleteNotice.status}${deleteNotice.closing ? " inventory-delete-notice--closing" : ""}`}
          role={deleteNotice.status === "error" ? "alert" : "status"}
          aria-live={deleteNotice.status === "error" ? "assertive" : "polite"}
        >
          {deleteNotice.image ? (
            <img
              className="inventory-delete-notice__image"
              src={deleteNotice.image}
              alt={deleteNotice.name}
            />
          ) : (
            <div className="inventory-delete-notice__image inventory-delete-notice__image--empty">
              <ImageIcon size={22} aria-hidden="true" />
            </div>
          )}
          <div className="inventory-delete-notice__content">
            <div className="inventory-delete-notice__name">{deleteNotice.name}</div>
            <div className="inventory-delete-notice__message">
              {deleteNotice.status === "loading" ? (
                <>
                  <ClassicLoader size={16} color="#2563eb" />
                  <span>Deleting product...</span>
                </>
              ) : deleteNotice.status === "success" ? (
                <>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{deleteNotice.message || "Product deleted successfully!"}</span>
                </>
              ) : (
                <>
                  <CircleAlert size={16} aria-hidden="true" />
                  <span>{deleteNotice.message || "Failed to delete product."}</span>
                </>
              )}
            </div>
          </div>
          {deleteNotice.status !== "loading" && (
            <button
              type="button"
              className="inventory-delete-notice__dismiss"
              onClick={dismissDeleteNotice}
              disabled={deleteNotice.closing}
              aria-label="Dismiss delete notification"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          )}
        </aside>
      )}

      <section className="content-section">
        <main className="main-wrapper">
          <div className="container">
            {/* Product Grid */}
            <section>
              {loading ? (
                <p className="No-product">Loading…</p>
              ) : error ? (
                <p className="No-product">{error}</p>
              ) : products.length === 0 ? (
                <p className="No-product">No product yet</p>
              ) : (
                <div className="product-grid">
                  {products.map((product) => (
                    <div className="product-card" key={product._id}>
                      <div className="card-image-wrapper">
                        <img
                          src={product.images?.[0]?.url}
                          alt={product.name}
                        />
                      </div>

                      <div className="card-content">
                        <div className="card-header">
                          <span className="sku">{product.sku}</span>
                          <span className="rating">★ 4.8 (382)</span>
                        </div>

                        <h3 className="product-title">{product.name}</h3>
                        <p className="product-desc">{product.description}</p>

                        <div className="stock-info">
                          <span className="dot green"></span> {product.stock} in
                          stock
                        </div>

                        <div className="price-row">
                          <div className="price-block">
                            <span className="current-price">
                              ₦{Number(product.price).toLocaleString()}
                            </span>
                          </div>

                          <div className="action-btn">
                            <button
                              className="btn-add-cart"
                              onClick={() => navigate(`/vendor/products?edit=${encodeURIComponent(product._id)}`)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn-add-cart"
                              onClick={() => handleOpenDeleteModal(product)}
                              disabled={deleteNotice?.status === "loading"}
                            >
                              {deleteNotice?.status === "loading" &&
                              deleteNotice.productId === product._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                            {/* <button
                              className="btn-add-cart"
                              disabled={deletingId === product._id}
                              onClick={() => handleDelete(product._id)}
                            >
                              {deletingId === product._id ? (
                                <>
                                  <span className="spinner"></span> Deleting
                                </>
                              ) : (
                                "Delete"
                              )}
                            </button> */}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pagination-row">
                <span className="showing-text">
                  Showing {products.length} products
                </span>
                <div className="pagination-controls">
                  <button className="page-btn">Previous</button>
                  <button className="page-btn active">1</button>
                  <button className="page-btn">2</button>
                  <button className="page-btn">3</button>
                  <button className="page-btn">Next</button>
                </div>
              </div>
            </section>

            {/* Reviews Section (static placeholder content) */}
            {/* <div className="reviews-section">
              <div className="reviews-header">
                <h2>Verified Customer Reviews & Feedback</h2>
                <div className="overall-rating">
                  <span className="big-score">4.9 / 5.0</span>
                  <div className="stars">★★★★★</div>
                </div>
              </div>

              <div className="reviews-grid">
                <div className="review-card">
                  <div className="review-stars">
                    ★★★★★ <span className="review-date">3 days ago</span>
                  </div>
                  <p className="review-text">
                    "The NovaPro Studio DAC is absolutely flawless. Noise floor
                    is completely inaudible on high-sensitivity IEMs."
                  </p>
                  <div className="reviewer-info">
                    <span className="reviewer-name">Julian R.</span>
                    <span className="review-item">
                      Purchased: NovaPro Studio DAC
                    </span>
                  </div>
                </div>

                <div className="review-card">
                  <div className="review-stars">
                    ★★★★★ <span className="review-date">1 week ago</span>
                  </div>
                  <p className="review-text">
                    "Build quality of the TechNova Ultra headphones rivals ₦300
                    flagships. ISTA-3A package survived rigorous postal
                    routing."
                  </p>
                  <div className="reviewer-info">
                    <span className="reviewer-name">Marcus V.</span>
                    <span className="review-item">
                      Purchased: TechNova Ultra ANC
                    </span>
                  </div>
                </div>

                <div className="review-card">
                  <div className="review-stars">
                    ★★★★★ <span className="review-date">2 weeks ago</span>
                  </div>
                  <p className="review-text">
                    "Customer support answered within 20 minutes when I inquired
                    about custom 4.4mm balanced cable pinouts."
                  </p>
                  <div className="reviewer-info">
                    <span className="reviewer-name">Dr. Elena K.</span>
                    <span className="review-item">
                      Purchased: Kevlar Audio Cable
                    </span>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </main>
      </section>

      <DeleteProductModal
        isOpen={isModalOpen}
        product={selectedProduct}
        onClose={handleCloseModal}
        onConfirm={handleDeleteSuccess}
        onDeleteState={handleDeleteState}
      />
    </>
  );
};

export default Inventory;
