import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Badge.css";
import marketImg from "../../../assets/assests.user/badge3.png";
import electronicsImg from "../../../assets/assests.user/badge2.png";
import solarImg from "../../../assets/assests.user/badge4.png";
// import groceriesImg from "../../../assets/assests.user/badge4.png";
import fashionImg from "../../../assets/assests.user/badge1.png";

const Badges = () => {
  const [current, setCurrent] = useState(0);
  const slides = [
    {
      tag: "NIGERIA'S NO.1 MARKETPLACE",
      title: "Exclusive Marketplace Deals in Naira (₦)",
      sub: "Discover quality electronics, authentic Ankara prints, solar systems and daily groceries delivered fast nationwide.",
      buttonText: "Explore Nationwide Market",
      buttonLink: "/shop",
      bg: "radial-gradient(circle at 85% 50%, rgba(34,211,238,.40), transparent 45%), linear-gradient(135deg, #07122e 0%, #1e40af 100%)",
      image: marketImg,
    },
    {
      tag: "ELECTRONICS",
      title: "Latest Phones & Gadgets at Honest Prices",
      sub: "Brand-new smartphones, laptops and accessories from verified sellers, with warranty and fast delivery.",
      buttonText: "Shop Electronics",
      buttonLink: "/shop?category=electronics",
      bg: "radial-gradient(circle at 85% 50%, rgba(37,99,235,.55), transparent 45%), linear-gradient(135deg, #040d24 0%, #0a2158 100%)",
      image: electronicsImg,
    },
    {
      tag: "FASHION",
      title: "Authentic Ankara & Trendy Styles",
      sub: "From native wears to street fashion, find outfits made by Nigerian designers and tailors.",
      buttonText: "Shop Fashion",
      buttonLink: "/shop?category=fashion",
      bg: "linear-gradient(135deg, #052e1c, #d97706)",
      image: fashionImg,
    },
    {
      tag: "POWER UP",
      title: "Solar & Home Energy Solutions",
      sub: "Beat the blackout with solar panels, inverters and rechargeable lights, installed or delivered to you.",
      buttonText: "Shop Solar",
      buttonLink: "/shop?category=home",
      bg: "linear-gradient(120deg, #020B16 0%, #092B36 55%, #064E3B 100%)",
      image: solarImg,
    },
  ];

  useEffect(() => {
    const timer = setInterval(
      () => setCurrent((c) => (c + 1) % slides.length),
      5000,
    );
    return () => clearInterval(timer);
  }, []);

  const slide = slides[current];

  return (
    <section className="hero-banner" style={{ background: slide.bg }}>
      <div key={current} className="hero-content animate-slide-down">
        <span className="hero-tag">{slide.tag}</span>
        <div className="hero-title" style={{ color: "white" }}>
          {slide.title}
        </div>
        <p className="hero-subtitle">{slide.sub}</p>
        <Link to={slide.buttonLink} className="hero-btn">
          {slide.buttonText}
        </Link>
      </div>

      <img
        key={`img-${current}`}
        src={slide.image}
        alt={slide.tag}
        className="hero-img"
      />

      <div className="hero-dots">
        {slides.map((_, i) => (
          <span
            key={i}
            className={`dot ${i === current ? "active" : ""}`}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>
    </section>
  );
};

export default Badges;
