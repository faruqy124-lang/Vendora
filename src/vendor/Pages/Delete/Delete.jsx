import React, { useEffect, useState } from "react";
import "./DeleteProductModal.css";
import { Check, FileWarning, Info, Trash, X } from "lucide-react";
import api from "../../../services/Api";
import ClassicLoader from "../../../components/Animation";

export default function DeleteProductModal({
  isOpen,
  onClose,
  product,
  onConfirm,
  onDeleteState,
}) {
  const [details, setDetails] = useState(null);
  const [loadError, setLoadError] = useState(null);

  // 1. Renamed state to isDeleting for clarity
  const [isDeleting, setIsDeleting] = useState(false);

  const productId = product?._id;

  useEffect(() => {
    if (!isOpen || !productId) return;

    let cancelled = false;
    setDetails(null);
    setLoadError(null);

    api
      .get(`/products/vendor/product/${productId}`)
      .then((res) => {
        if (!cancelled) setDetails(res.data.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err.response?.data?.message || "Could not load the latest details",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, productId]);

  if (!isOpen) return null;

  const p = details || product || {};
  const images = p.images || [];

  // 2. Removed the `id` parameter, using `p._id` directly
  const handleDelete = async () => {
    const deletedProduct = {
      productId: p._id,
      name: p.name || "Product",
      image: images[0]?.url || p.imageUrl || null,
    };

    setIsDeleting(true);
    onDeleteState({ ...deletedProduct, status: "loading" });
    try {
      const response = await api.delete(`/products/${p._id}`);
      const deleteResult = response.data || {};
      onConfirm(p._id);
      onDeleteState({
        ...deletedProduct,
        status: deleteResult.refundFailed ? "error" : "success",
        message: deleteResult.message,
      });
    } catch (err) {
      console.log("Delete failed:", err.response?.data || err.message);
      setIsDeleting(false);
      onDeleteState({ ...deletedProduct, status: "error" });
      return;
    }

    setIsDeleting(false);
  };

  return (
    <div className="dp-overlay" onClick={() => !isDeleting && onClose()}>
      <div className="dp-modal" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="dp-header">
          <div className="dp-header__icon-wrap">
            <Trash size={20} className="dp-icon-red" />
          </div>
          <div className="dp-header__text">
            <h2>Delete Product Listing</h2>
            <p>This action is permanent and cannot be undone.</p>
          </div>
          <button
            className="dp-close-btn"
            onClick={onClose}
            disabled={isDeleting}
          >
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="dp-body">
          {/* PRODUCT PREVIEW CARD */}
          <div className="dp-product-preview">
            <img
              src={
                images[0]?.url ||
                p.imageUrl ||
                "https://via.placeholder.com/150"
              }
              alt={p.name}
              className="dp-product-img"
            />
            <div className="dp-product-info">
              <h3 className="dp-product-title">
                {p.name
                  ? p.name.length > 35
                    ? p.name.substring(0, 35) + "..."
                    : p.name
                  : "Loading..."}
              </h3>
              <div className="dp-product-meta">
                SKU: {p.sku || "—"} &bull; ₦
                {Number(p.price || 0).toLocaleString()} &bull; {p.stock ?? 0} in
                stock
              </div>
            </div>
            <span className="dp-badge dp-badge--active">Active Listing</span>
          </div>

          {/* SAFEGUARD SECTION */}
          <div className="dp-safeguard-section">
            <div className="dp-check-list">
              <div className="dp-check-item">
                <Check size={18} className="dp-icon-purple" />
                <p>
                  <strong>Active Escrow Orders: 0 pending</strong> — Safe to
                  remove without disrupting in-transit buyer funds.
                </p>
              </div>

              <div className="dp-check-item">
                <FileWarning size={18} className="dp-icon-gray" />
                <p>
                  <strong>Listing & Analytics:</strong> Will be permanently
                  removed from public storefront, search index, and Node LN-04
                  inventory.
                </p>
              </div>
            </div>
          </div>

          {/* COMPLIANCE NOTE */}
          <div className="dp-compliance-note">
            <Info size={16} className="dp-icon-gray" />
            <p>
              Historical settled order receipts and audit logs will be retained
              for compliance.
            </p>
          </div>

          {loadError && (
            <p style={{ color: "#dc2626", fontSize: 13, margin: "10px 0 0" }}>
              {loadError}
            </p>
          )}
        </div>

        {/* FOOTER */}
        <div className="dp-footer">
          <button
            className="dp-btn dp-btn--outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            className="dp-btn dp-btn--danger"
            onClick={handleDelete} // <-- No arguments needed here anymore
            disabled={isDeleting}
          >
            {isDeleting ? <ClassicLoader size={16} color="#fff" /> : <Trash size={16} />}
            {isDeleting ? "Deleting…" : "Delete Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
