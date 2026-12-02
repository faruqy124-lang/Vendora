import { UploadIcon, VerifiedIcon, X } from "lucide-react";
import { useAuth } from "../../../content/Auth.content";
import Header from "../../../user/Components/Header/Header";
import Sidebar from "../../../user/Components/SideBar/Sidebar ";
import { TbCurrencyNaira } from "react-icons/tb";
import "./UploadProduct.css";
import { useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../../../services/Api";

// Capitalizes the first letter of every word (your original helper)
const titleCase = (str = "") =>
  str
    .toLocaleLowerCase()
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());

const UploadProduct = () => {
  const { user } = useAuth();

  // Preview blobs — view-layer only, kept out of Formik on purpose
  const [previews, setPreviews] = useState([]);

  // Hidden file input ref
  const fileInputRef = useRef(null);

  // ---- Validation schema ----
  const validationSchema = Yup.object({
    name: Yup.string()
      .trim()
      .min(3, "Name must be at least 3 characters")
      .required("Product name is required"),
    description: Yup.string()
      .trim()
      .min(20, "Description must be at least 20 characters")
      .max(500, "Max 500 characters")
      .required("Description is required"),
    price: Yup.number()
      .typeError("Price must be a number")
      .positive("Price must be greater than 0")
      .required("Price is required"),
    category: Yup.string().required("Category is required"),
    stock: Yup.number()
      .typeError("Stock must be a number")
      .integer("Stock must be a whole number")
      .min(0, "Stock can't be negative")
      .required("Stock is required"),
    sku: Yup.string().trim().required("SKU is required"),
    images: Yup.array()
      .min(1, "Upload at least one image")
      .max(6, "Max 6 images")
      .required("Images are required"),
  });

  // ---- Formik instance ----
  const formik = useFormik({
    initialValues: {
      name: "",
      description: "",
      price: "",
      category: "Electronics",
      stock: "",
      sku: "",
      images: [], // File[]
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      // Build multipart body — files can't be serialized in JSON
      const fd = new FormData();
      fd.append("name", values.name.trim());
      fd.append("description", values.description.trim());
      fd.append("price", values.price);
      fd.append("category", values.category);
      fd.append("stock", values.stock);
      fd.append("sku", values.sku.trim());
      values.images.forEach((file) => fd.append("images", file)); // must match upload.array("images")
      try {
        const res = await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        console.log("Uploaded:", res.data);
        alert("Product published!");

        previews.forEach((url) => URL.revokeObjectURL(url));
        setPreviews([]);
        resetForm();
      } catch (err) {
        const message =
          err.response?.data?.message || err.message || "Upload failed";
        console.error("Upload failed:", message);
        alert(`Upload failed: ${message}`);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // ---- File selection ----
  const handleFileInput = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;

    // Validate size + type here (Yup only checks count)
    const valid = picked.filter(
      (f) => f.type.startsWith("image/") && f.size <= 5 * 1024 * 1024,
    );

    // Merge with existing files, cap at 6
    const merged = [...formik.values.images, ...valid].slice(0, 6);

    // Generate previews for the newly added files only
    const newPreviews = valid
      .slice(0, 6 - formik.values.images.length)
      .map((f) => URL.createObjectURL(f));

    formik.setFieldValue("images", merged);
    setPreviews((prev) => [...prev, ...newPreviews]);

    // Reset so selecting the same file again still triggers onChange
    e.target.value = "";
  };

  const removeImage = (index) => {
    const nextImages = formik.values.images.filter((_, i) => i !== index);
    const nextPreviews = previews.filter((_, i) => i !== index);

    // Revoke the removed blob URL
    URL.revokeObjectURL(previews[index]);

    formik.setFieldValue("images", nextImages);
    setPreviews(nextPreviews);
  };

  return (
    <>
      <title>Vendora - Upload Product</title>
      <Header />
      <Sidebar role={user.role} />

      <section className="content-section">
        <main className="main-wrapper">
          <div className="upload-page-container">
            <div className="upload-page-header">
              <div className="header-title-wrap">
                <div>
                  <h1>Upload new product</h1>
                </div>
              </div>
            </div>

            {/* Wrap in <form> so Enter key + handleSubmit work naturally */}
            <form onSubmit={formik.handleSubmit}>
              <div className="upload-layout">
                {/* ---------- LEFT: FORM ---------- */}
                <div className="form-column">
                  <div className="up-panel">
                    {/* ---- Images ---- */}
                    <div className="section-header">
                      <h2>Product Images</h2>
                    </div>

                    <div
                      className="upload-dropzone"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handleFileInput}
                      />
                      <div className="upload-icon-wrap">
                        <span className="material-symbols-outlined text-primary">
                          <UploadIcon />
                        </span>
                      </div>
                      <div className="upload-text">
                        <strong>
                          Drag and drop images here, or{" "}
                          <span className="text-primary cursor-pointer hover:underline">
                            click to browse
                          </span>
                        </strong>
                      </div>
                      <div className="upload-subtext">
                        JPG, PNG • Max 5MB each • Up to 6 images
                      </div>
                      {formik.touched.images && formik.errors.images && (
                        <p className="field-error">{formik.errors.images}</p>
                      )}
                    </div>

                    <div className="image-thumbnails">
                      {previews.map((src, index) => (
                        <div className="thumbnail" key={src}>
                          <img src={src} alt={`Preview ${index + 1}`} />
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeImage(index)}
                          >
                            <span className="material-symbols-outlined text-xs">
                              <X />
                            </span>
                          </button>
                          {index === 0 && (
                            <span className="primary-badge">Primary</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* ---- Basic info ---- */}
                    <div className="up-form-group">
                      <label>Product name</label>
                      <input
                        type="text"
                        name="name"
                        className={`up-form-control${
                          formik.touched.name && formik.errors.name
                            ? " has-error"
                            : ""
                        }`}
                        placeholder="Wireless Bluetooth Headphones"
                        value={formik.values.name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                      />
                      {formik.touched.name && formik.errors.name && (
                        <p className="field-error">{formik.errors.name}</p>
                      )}
                    </div>

                    <div className="up-form-group">
                      <div className="label-row">
                        <label>Description</label>
                        <span className="char-count">
                          {formik.values.description.length} / 500
                        </span>
                      </div>
                      <textarea
                        name="description"
                        className={`up-form-control${
                          formik.touched.description &&
                          formik.errors.description
                            ? " has-error"
                            : ""
                        }`}
                        rows="4"
                        maxLength={500}
                        value={formik.values.description}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="Describe the product…"
                      ></textarea>
                      {formik.touched.description &&
                        formik.errors.description && (
                          <p className="field-error">
                            {formik.errors.description}
                          </p>
                        )}
                    </div>

                    <hr className="divider" />

                    {/* ---- Commercial details ---- */}
                    <h3 className="section-title">Commercial Details</h3>
                    <div className="up-form-grid">
                      <div className="up-form-group">
                        <label>Price (NGN)</label>
                        <div className="input-with-icon">
                          <span className="input-icon">
                            <div
                              style={{ display: "flex", alignItems: "center" }}
                            >
                              <TbCurrencyNaira size={20} />
                            </div>
                          </span>
                          <input
                            type="text"
                            name="price"
                            className={`up-form-control${
                              formik.touched.price && formik.errors.price
                                ? " has-error"
                                : ""
                            }`}
                            placeholder="500"
                            value={formik.values.price}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                          />
                        </div>
                        {formik.touched.price && formik.errors.price && (
                          <p className="field-error">{formik.errors.price}</p>
                        )}
                      </div>

                      <div className="up-form-group">
                        <label>Category</label>
                        <select
                          name="category"
                          className="up-form-control"
                          value={formik.values.category}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                        >
                          <option>Electronics</option>
                          <option>Audio</option>
                          <option>Accessories</option>
                        </select>
                      </div>

                      <div className="up-form-group">
                        <label>Stock quantity</label>
                        <div className="input-with-suffix">
                          <input
                            type="number"
                            name="stock"
                            className={`up-form-control${
                              formik.touched.stock && formik.errors.stock
                                ? " has-error"
                                : ""
                            }`}
                            placeholder="45"
                            value={formik.values.stock}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                          />
                          <span className="input-suffix">Units</span>
                        </div>
                        {formik.touched.stock && formik.errors.stock && (
                          <p className="field-error">{formik.errors.stock}</p>
                        )}
                      </div>

                      <div className="up-form-group">
                        <label>SKU</label>
                        <input
                          type="text"
                          name="sku"
                          className={`up-form-control${
                            formik.touched.sku && formik.errors.sku
                              ? " has-error"
                              : ""
                          }`}
                          placeholder="WH-BLK-001"
                          value={formik.values.sku}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                        />
                        {formik.touched.sku && formik.errors.sku && (
                          <p className="field-error">{formik.errors.sku}</p>
                        )}
                      </div>
                    </div>

                    {/* ---- Tags (unchanged — will be wired later) ---- */}
                    <div className="tags-section">
                      <h3 className="section-title">Taxonomy & Search Tags</h3>
                      <div className="tags-wrap">
                        <span className="tag">
                          wireless{" "}
                          <span className="material-symbols-outlined text-xs cursor-pointer hover:text-black">
                            close
                          </span>
                        </span>
                        <span className="tag">
                          headphones{" "}
                          <span className="material-symbols-outlined text-xs cursor-pointer hover:text-black">
                            close
                          </span>
                        </span>
                        <span className="tag">
                          bluetooth{" "}
                          <span className="material-symbols-outlined text-xs cursor-pointer hover:text-black">
                            close
                          </span>
                        </span>
                        <span className="tag">
                          noise-cancelling{" "}
                          <span className="material-symbols-outlined text-xs cursor-pointer hover:text-black">
                            close
                          </span>
                        </span>
                        <button type="button" className="up-btn-add-tag">
                          <span className="material-symbols-outlined text-sm">
                            +
                          </span>{" "}
                          Add tag
                        </button>
                      </div>
                      <p className="help-text">
                        Tags help buyers discover your product across market
                        category hierarchies and search queries.
                      </p>
                    </div>

                    {/* ---- Footer ---- */}
                    <div className="form-footer">
                      <div className="policy-check">
                        <span className="material-symbols-outlined text-sm">
                          <VerifiedIcon />
                        </span>
                        Policy check passed (Instant publishing eligible)
                      </div>
                      <div className="footer-buttons">
                        <button
                          type="button"
                          className="up-btn up-btn-outline"
                          disabled={formik.isSubmitting}
                        >
                          Save as draft
                        </button>
                        <button
                          type="submit"
                          className="up-btn up-btn-primary"
                          disabled={formik.isSubmitting}
                        >
                          <span className="material-symbols-outlined text-sm">
                            <UploadIcon />
                          </span>{" "}
                          {formik.isSubmitting
                            ? "Uploading…"
                            : "Publish product"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ---------- RIGHT: PREVIEW ---------- */}
                <div className="preview-column">
                  <div className="up-panel preview-panel">
                    <div className="preview-header">
                      <h2>WHAT BUYERS WILL SEE</h2>
                    </div>

                    <div className="mock-product-card">
                      <div className="mock-image-area">
                        {previews[0] ? (
                          <img src={previews[0]} alt="Product preview" />
                        ) : (
                          <img
                            src="data:image/jpeg;base64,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"
                            alt="Placeholder"
                          />
                        )}
                      </div>

                      <div className="mock-details">
                        <div className="mock-vendor-row">
                          <span className="mock-vendor">
                            {user.businessName.toUpperCase()}
                          </span>
                        </div>
                        <h3 className="mock-title">
                          {titleCase(formik.values.name || "Product name")}
                        </h3>

                        <div className="mock-price-row">
                          <div>
                            <div className="mock-price-label">Price</div>
                            <div className="mock-price">
                              ₦ {formik.values.price || "0"}
                            </div>
                          </div>
                          <button
                            type="submit"
                            className="up-btn up-btn-primary btn-cart"
                            disabled={formik.isSubmitting}
                          >
                            <span className="material-symbols-outlined text-sm">
                              <UploadIcon />
                            </span>
                            Upload product
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="preview-info">
                      <span className="material-symbols-outlined text-muted text-sm">
                        info
                      </span>
                      <p>
                        Shown this way on the Discover page and personalized
                        customer feeds across web and mobile surfaces.
                      </p>
                    </div>
                  </div>

                  <div className="up-panel readiness-panel">
                    <h3>Readiness Index</h3>
                    <div className="progress-bar-wrap">
                      <div
                        className="progress-bar-fill"
                        style={{ width: "92%" }}
                      ></div>
                    </div>
                    <div className="readiness-stats">
                      <span className="score-val">
                        92 <span className="text-muted font-normal">/ 100</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </main>
      </section>
    </>
  );
};

export default UploadProduct;
