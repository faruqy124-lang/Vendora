import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./ProductPage.css";
import Header from "../Header/Header";
import { useAuth } from "../../../content/Auth.content";
import Sidebar from "../SideBar/Sidebar ";
import api from "../../../services/Api"; // adjust the path if needed
import { ShoppingCart } from "lucide-react";

export default function ProductPage({ product: productProp }) {
  const { user } = useAuth();
  const { id } = useParams(); // from the URL /products/:id

  // ---- Load the product (skipped if a product prop is passed in) ----
  const [fetched, setFetched] = useState(null);
  const [loading, setLoading] = useState(!productProp);
  const [error, setError] = useState(null);
  const [active, setActive] = useState(0); // which image is selected

  useEffect(() => {
    if (productProp) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      setActive(0);
      try {
        const res = await api.get(`/products/${id}`);
        if (!cancelled) setFetched(res.data.data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? "Product not found"
              : err.response?.data?.message || err.message,
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, productProp]);

  if (loading) return <p className="No-product">Loading…</p>;
  if (error) return <p className="No-product">{error}</p>;

  // Fall back to your static demo data if no product is available
  const product = productProp || fetched;
  const p = product || {};
  const images = p.images || [];
  const vendor = p.vendor || {};
  const reviews = p.reviews || [];
  const recommended = p.recommended || [];

  const inStock = Number(p.stock) > 0;
  const price = Number(p.price || 0);

  return (
    <>
      {<Header />}
      {<Sidebar role={user?.role} />}

      {/* Main Product Hero Section */}
      <section className="content-section" style={{ padding: " 1.5rem" }}>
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
            <div className="pp-hero">
              {/* Left Column: Images */}
              <div className="pp-gallery">
                <div className="pp-gallery__main">
                  <div className="pp-gallery__badges">
                    <button className="pp-badge-btn">
                      <i className="material-symbols-outlined">360</i> 360° Spin
                    </button>
                  </div>
                  <img
                    src={images[active]?.url || "YOUR-MAIN-IMAGE-LINK"}
                    alt={p.name || "Product"}
                    className="pp-gallery__img"
                  />
                  <div className="pp-gallery__features">
                    <span>• 45dB Hybrid ANC</span>
                    <span>• 60h Total Playback</span>
                  </div>
                  <span className="pp-gallery__codec">
                    Lossless LDAC · 990kbps
                  </span>
                </div>
                <div className="pp-gallery__thumbnails">
                  {(images.length
                    ? images
                    : [
                        { url: "THUMB-1" },
                        { url: "THUMB-2" },
                        { url: "THUMB-3" },
                        { url: "THUMB-4" },
                      ]
                  ).map((img, i) => (
                    <div
                      key={img.publicId || i}
                      className={`pp-thumb${i === active ? " is-active" : ""}`}
                      onClick={() => setActive(i)}
                    >
                      <img
                        src={img.url}
                        alt={`${p.name || "Product"} ${i + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Buy Box */}
              <div className="pp-buy-box">
                <div className="pp-buy-box__header">
                  <div className="pp-vendor">
                    <span className="pp-vendor__logo">
                      {(vendor.businessName || "TN").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="pp-vendor__name">
                        {vendor.businessName || "TechNova Store"}{" "}
                        <i className="material-symbols-outlined pp-verified">
                          verified
                        </i>
                      </div>
                      <div className="pp-vendor__rating">
                        <span className="pp-stars">★★★★★</span> 4.9 (1,420
                        orders)
                      </div>
                    </div>
                  </div>
                  <span className="pp-top-merchant">Top Merchant</span>
                </div>

                <h1 className="pp-title">{p.name || "Product Name"}</h1>

                <div className="pp-meta-strip">
                  <span className="pp-stars">★★★★★</span>{" "}
                  <span className="pp-meta-link">4.8 (382 ratings)</span>
                  <span className="pp-dot-divider">•</span>
                </div>

                <div className="pp-price-block">
                  <div className="pp-price">
                    <span className="pp-price__currency">₦</span>
                    {Math.floor(price).toLocaleString()}.
                    <span className="pp-price__cents">
                      {String(Math.round((price % 1) * 100)).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                <div className="pp-stock-alert">
                  {inStock
                    ? `In stock (${p.stock} units left)`
                    : "Out of stock"}
                  <span className="pp-fast-tag">Fast Fulfillment</span>
                </div>

                <div className="pp-cart-actions">
                  <div className="pp-qty-selector">
                    <button>-</button>
                    <input type="text" value="1" readOnly />
                    <button>+</button>
                  </div>
                  <button className="pp-btn-cart" disabled={!inStock}>
                    <i className="material-symbols-outlined">{<ShoppingCart />}</i>{" "}
                    Add to Cart — ₦{price.toLocaleString()}
                  </button>
                </div>

                <div className="pp-trust-box">
                  <div className="pp-trust-item">
                    <i className="material-symbols-outlined">verified_user</i>
                    <div>
                      <strong>48-Hour Unboxing Inspection Period</strong>
                      <p>
                        Inspect sound quality and physical condition thoroughly
                        before vendor release activates.
                      </p>
                    </div>
                  </div>
                  <div className="pp-trust-item">
                    <i className="material-symbols-outlined">local_shipping</i>
                    <div>
                      <strong>Smart Courier Anti-Tamper Envelope</strong>
                      <p>
                        Tamper-evident packaging. Every unit serialized and
                        logged to Marketplace blockchain registry.
                      </p>
                    </div>
                  </div>
                  <div className="pp-trust-item">
                    <i className="material-symbols-outlined">
                      assignment_return
                    </i>
                    <div>
                      <strong>Free Zero-Damage Returns</strong>
                      <p>
                        Pre-paid insurance courier label included inside every
                        transit box.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="pp-tabs-container">
              <div className="pp-tabs">
                <button className="pp-tab is-active">
                  Full Specifications
                </button>
              </div>
            </div>

            {/* Specs Grid */}
            <div className="pp-specs-grid">
              <div className="pp-spec-column">
                <h4 className="pp-spec-title">ACOUSTICS & HARDWARE</h4>
                <ul className="pp-spec-list">
                  <li>
                    <span>Acoustic Driver</span>{" "}
                    <strong>40mm Beryllium Diaphragm</strong>
                  </li>
                  <li>
                    <span>Frequency Response</span>{" "}
                    <strong>10Hz – 45,000Hz (Hi-Res Audio Certified)</strong>
                  </li>
                  <li>
                    <span>Noise Cancellation Depth</span>{" "}
                    <strong>-45dB Hybrid Adaptive ANC (4 Mics)</strong>
                  </li>
                  <li>
                    <span>Microphone Array</span>{" "}
                    <strong>6x Beamforming with AI Wind Suppression</strong>
                  </li>
                </ul>
              </div>
              <div className="pp-spec-column">
                <h4 className="pp-spec-title">CONNECTIVITY & POWER</h4>
                <ul className="pp-spec-list">
                  <li>
                    <span>Bluetooth Specification</span>{" "}
                    <strong>v5.4 with LE Audio & Auracast</strong>
                  </li>
                  <li>
                    <span>Supported Codecs</span>{" "}
                    <strong>Sony LDAC, aptX Adaptive, AAC, SBC</strong>
                  </li>
                  <li>
                    <span>Battery Life Runtime</span>{" "}
                    <strong>60 hrs (ANC Off) / 45 hrs (ANC On)</strong>
                  </li>
                  <li>
                    <span>Quick Charge Velocity</span>{" "}
                    <strong>10 min charge = 5 hrs playback</strong>
                  </li>
                  <li>
                    <span>Unit Weight & Comfort</span>{" "}
                    <strong>259g ultra-lightweight magnesium alloy</strong>
                  </li>
                </ul>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="pp-reviews">
              <div className="pp-reviews__header">
                <div className="pp-reviews__score">
                  <h2>4.8</h2>
                  <div className="pp-stars">★★★★★</div>
                  <p>382 Total Verified Reviews</p>
                </div>
                <div className="pp-reviews__bars">
                  <div className="pp-bar-row">
                    <span>5</span>
                    <div className="pp-bar">
                      <div
                        className="pp-bar-fill"
                        style={{ width: "82%" }}
                      ></div>
                    </div>
                    <span>82%</span>
                  </div>
                  <div className="pp-bar-row">
                    <span>4</span>
                    <div className="pp-bar">
                      <div
                        className="pp-bar-fill"
                        style={{ width: "12%" }}
                      ></div>
                    </div>
                    <span>12%</span>
                  </div>
                  <div className="pp-bar-row">
                    <span>3</span>
                    <div className="pp-bar">
                      <div
                        className="pp-bar-fill"
                        style={{ width: "4%" }}
                      ></div>
                    </div>
                    <span>4%</span>
                  </div>
                  <div className="pp-bar-row">
                    <span>2</span>
                    <div className="pp-bar">
                      <div
                        className="pp-bar-fill"
                        style={{ width: "1%" }}
                      ></div>
                    </div>
                    <span>1%</span>
                  </div>
                  <div className="pp-bar-row">
                    <span>1</span>
                    <div className="pp-bar">
                      <div
                        className="pp-bar-fill"
                        style={{ width: "1%" }}
                      ></div>
                    </div>
                    <span>1%</span>
                  </div>
                </div>
                <div className="pp-reviews__highlights">
                  <span>
                    <i className="material-symbols-outlined">check_circle</i>{" "}
                    Noise Cancellation (97% positive)
                  </span>
                  <span>
                    <i className="material-symbols-outlined">check_circle</i>{" "}
                    Battery Longevity (99% positive)
                  </span>
                  <span>
                    <i className="material-symbols-outlined">check_circle</i>{" "}
                    Travel Ergonomics (94% positive)
                  </span>
                </div>
              </div>
            </div>

            {/* Recommended Hardware */}
            <div className="pp-recommended">
              <div className="pp-recommended__header">
                <div>
                  <h3>Recommended Companion Hardware</h3>
                  <p>
                    Verified accessories calibrated directly for TechNova
                    acoustic systems.
                  </p>
                </div>
                <div className="pp-carousel-arrows">
                  <button>
                    <i className="material-symbols-outlined">chevron_left</i>
                  </button>
                  <button>
                    <i className="material-symbols-outlined">chevron_right</i>
                  </button>
                </div>
              </div>

              <div className="pp-rec-grid">
                {(recommended.length
                  ? recommended
                  : [
                      {
                        brand: "TECHNOVA · GEN 2",
                        name: "Braided USB-C Fast Charger Cable (2m)",
                        price: 19.99,
                        img: "REC-IMG-1",
                      },
                      {
                        brand: "TRAVEL ARMOR",
                        name: "Hard Shell Heavy-Duty Travel Vault",
                        price: 24.5,
                        img: "REC-IMG-2",
                      },
                      {
                        brand: "ACOUSTIC COMFORT",
                        name: "Cooling-Gel Memory Foam Cushion Pair",
                        price: 14.99,
                        img: "REC-IMG-3",
                      },
                    ]
                ).map((rec, i) => (
                  <div className="pp-rec-card" key={i}>
                    <div className="pp-rec-card__img">
                      <img src={rec.img} alt={rec.name} />
                    </div>
                    <div className="pp-rec-card__info">
                      <span className="pp-rec-brand">{rec.brand}</span>
                      <h4>{rec.name}</h4>
                      <div className="pp-rec-price-row">
                        <strong>${Number(rec.price).toFixed(2)}</strong>
                        <button>+ Add</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </section>
    </>
  );
}
