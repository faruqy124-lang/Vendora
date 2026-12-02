import React, { useEffect, useMemo, useState } from "react";
import "./product.css";

// ---------------------------------------------------------------
// MOCK DATA — swap this for a fetch() when your backend is ready
// ---------------------------------------------------------------
const MOCK_PRODUCTS = [
  {
    id: "TN-ANC-900",
    category: "audio",
    name: "TechNova Ultra ANC Wireless Headphones",
    description:
      "Dual-driver active noise cancellation with 48h lossless playback and low latency aptX Adaptive codec.",
    price: 89.99,
    originalPrice: 119.99,
    rating: 4.8,
    reviews: 382,
    stock: "42 units in Node LN-04",
    badge: { text: "Best Seller", type: "primary" },
    discountBadge: "-25% OFF",
    delivery: "Instant Release",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDXRRYQrVGcsmBekrhlQDfEQ2K5PJsv1txGTgXvl6cvgX0cbyNRaTiPCe3dYn4U8uSagPXzbhLVdNrxo1ttPVsgJuC7eqz5pkFJlv9HdV9l4iqg_n2UHmnz94cRh5KNfoPi_wF1xZGWRGHkq_Y5pqIHNBYeu8shXcw9q87JxyxXtdCEJnkJvnTCLDiyAmaTcRWC6Uc9J3fLj5SDIYsQFmBr19XE5ZDNzVeC56DTiiEe",
  },
  {
    id: "TN-DAC-PRO",
    category: "audio",
    name: "NovaPro Studio DAC & Headphone Amp",
    description:
      "Reference ESS Sabre ES9038 chip with balanced 4.4mm Pentaconn and XLR line outs. 32-bit/768kHz DSD512 support.",
    price: 149.0,
    rating: 4.9,
    reviews: 118,
    stock: "18 units ready to ship",
    badge: { text: "Audiophile Grade", type: "secondary" },
    delivery: "2-Year Warranty",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAhSJNDxmm5qfPGOVlk7cF2lyvjXPl_dLh3bbwlbWh4Y84gqYNx7VAZzGGsTmK1PLHbBmS2qTH1TORVlI7wH7gz7Cq6b0UFz5TOfqFHd3zbE5ZpC1XMj9lLGgRBl9J9xTvdoHTpf5ryhB91lMNulwRiVeogZ6EBkvbUcumE57Tn7R3Ir62y5DxX-b0faFJQZOiEkBSzhRTAeGxhYt7bGhmKoqYedrWHcabDoaGRsdTe",
  },
  {
    id: "TN-BUDS-7",
    category: "wearables",
    name: "AeroBuds Pro True Wireless Earbuds",
    description:
      "Ultra-lightweight IPX7 sport buds with transparency pass-through and rapid Qi wireless inductive charging.",
    price: 59.99,
    originalPrice: 79.99,
    rating: 4.7,
    reviews: 620,
    stock: "95 units in stock",
    badge: { text: "IPX7 Waterproof", type: "surface" },
    discountBadge: "-25% OFF",
    delivery: "Qi Charging Case",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBYD56TmP2O6MHPRets6Dqs6TTgi1_tbzz2DX1PBwRxapgH3Tonf7XKAk76M_mmoOTKR4EUsmOyyfwvGZuJwxU9vw1sBxlxm2pb9BaWhdEC8zBTbrOQ6R6hxjSBJ80YrKwIPXd5mOZdUylORjijmVCx-qhaos9Ir9j97z0sMr8d6AIcHYx_sVz2oJzJjoEjAJfG2mB1mij36uwG9C5GTbi4EnTcYDXh6DHKq_lj3WM-",
  },
  {
    id: "TN-CAB-35C",
    category: "peripherals",
    name: "TechNova Braided Kevlar Audio Cable 3.5mm to Type-C",
    description:
      "Reinforced aramid ballistic core with integrated 24-bit DAC bypass circuit for smartphones and laptops.",
    price: 18.5,
    rating: 4.9,
    reviews: 240,
    stock: "230 units in Node LN-04",
    badge: { text: "Military Spec", type: "surface" },
    delivery: "1.5m Length",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDhHaCjbnUJwUUbR7h3HZNFB_qLMnSpGBZZHbdbisnnln_GfRoEqeRPIvQORnAwxUGwVPYIJOGT5X0ZnD9miXxaqituaLk0VwXfVylwx0sMf0CQXS75VaS5OscWjJ39gA-S8cHUTIhT-s8YZ3C1qHoRpsNM7a_CSqD2WRxOj44mLL6XgUiRQPA1PgcSwUQTKvQuBLEC7vLK73I_eeMepA3cSyqgtmmrpDAfFp9IgwT5",
  },
  {
    id: "TN-SPK-PAIR",
    category: "audio",
    name: "Acoustic Soundstage Desk Speakers (Pair)",
    description:
      "Bi-amplified 60W RMS studio monitors featuring carbon fiber cones, optical TOSLink inputs, and sub-out.",
    price: 210.0,
    rating: 4.9,
    reviews: 88,
    stock: "9 pairs available",
    badge: { text: "Free Freight Delivery", type: "secondary" },
    delivery: "Direct Freight Insured",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBn9Noy36wari_EQaPMESOl3GqxwinIE2de0t5qhLoYta9PAik_3C8kXntJYcaft48-TMbAGly3wpxTZHNzbwkI2dHRhaOWtCDaRiEdEFcjuWM9X0I4OpTOGR8GBoj36rirvHGiJJceb7_HLvHDkMYw2LmcTNoyzYZxOJsMpYgUq1B2v2Y0Z0iX5XJYJQwc17cD2IZ7mwIVUH3j96tA-WK7kJ3MU8qx8sj30P_HFNqa",
  },
  {
    id: "TN-ACC-STND",
    category: "peripherals",
    name: "Ergonomic Memory Foam Headphone Stand",
    description:
      "Contoured leather-padded cradle designed to prevent headband degradation with weighted non-slip steel base.",
    price: 34.0,
    rating: 4.6,
    reviews: 154,
    stock: "64 units in stock",
    badge: { text: "Solid Walnut", type: "surface" },
    delivery: "Cable Routing Groove",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAtHl_T0bI4CbSRtz67DATTaTpMf2OI1Zcg60k5OzGCABIlDRXly1lTFuqVuPAsCq_4qsqNC5VprvtQuO-OEMczYUIwjJALljcuqmvAx4IUbnWCSFN9g_H-3woCFf9CCRkxatTFdR3LQWkRriwwqOYEczZEJK26LeEdVonavoJLZ2MLiAoyNb71a_8VWfGVFkkA8wy_lInWUJEeAkTAYpC-zuppKav96Lmoq40zcmOB",
  },
];

const CATEGORIES = [
  { id: "all", label: "All Products" },
  { id: "audio", label: "Audio & Acoustics" },
  { id: "peripherals", label: "Peripherals & Cables" },
  { id: "wearables", label: "Smart Wearables" },
  { id: "bundles", label: "Sale & Bundles" },
];

const REVIEWS = [
  {
    id: 1,
    rating: 5,
    time: "3 days ago",
    text: "The NovaPro Studio DAC is absolutely flawless. Noise floor is completely inaudible on high-sensitivity IEMs. Dispatch from Node LN-04 took less than 24 hours.",
    author: "Julian R.",
    product: "NovaPro Studio DAC & Headphone Amp",
  },
  {
    id: 2,
    rating: 5,
    time: "1 week ago",
    text: "Build quality of the TechNova Ultra headphones rivals ₦300 flagships. ISTA-3A package survived rigorous postal routing with zero box dings. Highly recommend.",
    author: "Marcus V.",
    product: "TechNova Ultra ANC Headphones",
  },
  {
    id: 3,
    rating: 4,
    time: "2 weeks ago",
    text: "Customer support answered within 20 minutes when I inquired about custom 4.4mm balanced cable pinouts. Clean multi-vendor transaction.",
    author: "Dr. Elena K.",
    product: "Kevlar Audio Cable + AeroBuds",
  },
];

// ---------------------------------------------------------------
// ICON — uses Google Material Symbols (already on the page)
// ---------------------------------------------------------------
const Icon = ({ name, size = 18, className = "", style }) => (
  <span
    className={`material-symbols-outlined ₦{className}`}
    style={{ fontSize: size, ...style }}
  >
    {name}
  </span>
);

// ---------------------------------------------------------------
// MAIN PAGE
// ---------------------------------------------------------------
export default function VendorStore() {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [toast, setToast] = useState({ show: false, message: "" });

  // Simulate backend load. Replace with:
  //   fetch("/api/vendors/technova/products").then(r => r.json()).then(setProducts)
  useEffect(() => {
    setProducts(MOCK_PRODUCTS);
  }, []);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    switch (sortBy) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "rating":
        return [...list].sort((a, b) => b.rating - a.rating);
      case "bestselling":
        return [...list].sort((a, b) => b.reviews - a.reviews);
      default:
        return list;
    }
  }, [products, activeCategory, searchTerm, sortBy]);

  const handleAddToCart = (product) => {
    // TODO: call your backend / cart context here
    setToast({ show: true, message: product.name });
    setTimeout(() => setToast({ show: false, message: "" }), 3000);
  };

  return (
    <div className="vs-page">
     

      {/* ============ CATALOG ============ */}
      <section id="vs-catalog" className="vs-catalog">
        <div className="vs-card vs-catalog__controls">
          <div className="vs-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`vs-tab ₦{
                  activeCategory === cat.id ? "is-active" : ""
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="vs-toolbar">
            <div className="vs-search">
              <Icon name="search" size={18} className="vs-search__icon" />
              <input
                className="vs-search__input"
                placeholder="Search products in TechNova Store..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="vs-sort">
              <span className="vs-sort__label">
                <Icon name="tune" size={16} /> Sort:
              </span>
              <select
                className="vs-sort__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="bestselling">Best Selling</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <p className="vs-empty">No products match your filters.</p>
        ) : (
          <div className="vs-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>

  

      {/* ============ TOAST ============ */}
      <div className={`vs-toast ₦{toast.show ? "is-visible" : ""}`}>
        <Icon name="check_circle" size={20} className="vs-primary" />
        <div>
          <strong>Added to cart</strong>
          <p>{toast.message}</p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// SMALL SUB-COMPONENTS
// ---------------------------------------------------------------
function Metric({ label, value, icon, extra, mono, dot }) {
  return (
    <div className="vs-metric">
      <span className="vs-metric__label">{label}</span>
      <span className={`vs-metric__value ₦{mono ? "vs-mono" : ""}`}>
        {value}
        {icon && (
          <Icon
            name={icon}
            size={14}
            className="vs-primary"
            style={{ fontVariationSettings: "'FILL' 1" }}
          />
        )}
        {extra && <span className="vs-mono-small">{extra}</span>}
        {dot && <span className="vs-dot" />}
      </span>
    </div>
  );
}

function TrustItem({ icon, text }) {
  return (
    <span className="vs-trust-item">
      <Icon name={icon} size={16} className="vs-primary" />
      {text}
    </span>
  );
}

function ProductCard({ product, onAddToCart }) {
  return (
    <article className="vs-product">
      <div className="vs-product__image-wrap">
        <img
          className="vs-product__image"
          src={product.imageUrl}
          alt={product.name}
        />
        <div className="vs-product__badges">
          {product.badge && (
            <span className={`vs-badge vs-badge--₦{product.badge.type}`}>
              {product.badge.text}
            </span>
          )}
          {product.discountBadge && (
            <span className="vs-badge vs-badge--discount">
              {product.discountBadge}
            </span>
          )}
        </div>
        <span className="vs-product__escrow">
          <Icon name="verified_user" size={12} className="vs-primary" /> Escrow
        </span>
      </div>

      <div className="vs-product__body">
        <div className="vs-product__meta">
          <span className="vs-mono-small">SKU: {product.id}</span>
          <span className="vs-product__rating">
            <Icon
              name="star"
              size={13}
              className="vs-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            />
            {product.rating.toFixed(1)}{" "}
            <span className="vs-mono-small">({product.reviews})</span>
          </span>
        </div>

        <h3 className="vs-product__title">{product.name}</h3>
        <p className="vs-product__desc">{product.description}</p>

        <p className="vs-product__stock">
          <span className="vs-dot" /> {product.stock}
        </p>
      </div>

      <div className="vs-product__footer">
        <div className="vs-product__price-row">
          <div className="vs-product__price">
            <strong>₦{product.price.toFixed(2)}</strong>
            {product.originalPrice && (
              <s>₦{product.originalPrice.toFixed(2)}</s>
            )}
          </div>
          <span className="vs-mono-small">{product.delivery}</span>
        </div>
        <button
          className="vs-btn vs-btn--primary vs-btn--block"
          onClick={() => onAddToCart(product)}
        >
          <Icon name="add_shopping_cart" size={16} /> Add to Cart
        </button>
      </div>
    </article>
  );
}

function TrustCard({ icon, title, description }) {
  return (
    <div className="vs-card vs-trust">
      <div className="vs-trust__icon">
        <Icon name={icon} size={22} />
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
    </div>
  );
}