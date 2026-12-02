import { useState, useEffect } from "react";
import "./Auth.css";

const LeftContent = ({ role, pageType }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const content = {
    user: {
      title: "Discover Thousands of Products from ",
      highlight: "Verified Sellers.",
      sub: "Enjoy convenient shopping, instant order updates, and swift delivery.",
      features: [
        "Over 10,000+ authentic products available",
        "Secure payment & multi-store cart checkout",
        "Live doorstep tracking for every dispatch",
      ],
      testimonials: [
        {
          quote:
            '"I ordered in the morning and my package arrived before evening. Truly impressive service."',
          author: "Ngozi Eze",
          role: "Customer",
          avatar: "NE",
        },
        {
          quote:
            '"Buying from different stores in one cart saved me so much time and delivery cost."',
          author: "Ibrahim Musa",
          role: "Customer",
          avatar: "IM",
        },
        {
          quote:
            '"The live tracking is my favourite part. I always know exactly when to expect my order."',
          author: "Bisi Adeyemi",
          role: "Customer",
          avatar: "BA",
        },
      ],
    },
    vendor: {
      title: "Grow Your Business and Reach ",
      highlight: "Millions of Shoppers.",
      sub: "Set up your digital storefront in minutes.",
      features: [
        "Zero upfront setup fees - start selling today",
        "Real-time analytics and inventory management",
        "Secure, automated payouts directly to your bank",
      ],
      testimonials: [
        {
          quote:
            '"I set up my store in one afternoon and made my first sale the very next day."',
          author: "Ada Nwosu",
          role: "Home Decor Vendor",
          avatar: "AN",
        },
        {
          quote:
            '"Payouts reach my bank on time, every time. It makes planning my business so much easier."',
          author: "Emeka Obi",
          role: "Electronics Vendor",
          avatar: "EO",
        },
        {
          quote:
            '"The analytics show me which products sell best, so I always know what to restock."',
          author: "Funke Balogun",
          role: "Beauty Vendor",
          avatar: "FB",
        },
      ],
    },
    rider: {
      title: "Earn Money on Your Schedule with ",
      highlight: "Flexible Deliveries.",
      sub: "Join our fleet of delivery partners.",
      features: [
        "Flexible hours - work when it suits you",
        "Competitive pay with daily withdrawals",
        "24/7 dedicated support for delivery partners",
      ],
      testimonials: [
        {
          quote:
            '"I choose my own hours and get paid daily. It fits perfectly around my other work."',
          author: "Segun Ojo",
          role: "Delivery Partner",
          avatar: "SO",
        },
        {
          quote:
            '"The routes are clear and the support team answers fast whenever I have a problem."',
          author: "Musa Danjuma",
          role: "Delivery Partner",
          avatar: "MD",
        },
        {
          quote:
            '"Daily withdrawals mean I never wait for my money. Best flexible job I have had."',
          author: "Kemi Alabi",
          role: "Delivery Partner",
          avatar: "KA",
        },
      ],
    },
    login: {
      title: "Welcome Back to ",
      highlight: "VENDORA.",
      sub: "Log in to manage your orders, track deliveries, or oversee your store.",
      features: [
        "Access your personalized dashboard",
        "Track your recent orders and payouts",
        "Manage your account settings securely",
      ],
        testimonials: [
        {
          quote: '"I love how easy it is to jump right back into my dashboard."',
          author: "Sarah J.",
          role: "Vendor",
          avatar: "SJ",
        },
        {
          quote: '"The fastest delivery platform I\'ve ever used."',
          author: "John D.",
          role: "Shopper",
          avatar: "JD",
        },
        {
          quote: '"Logging in to check my daily earnings is so simple."',
          author: "Tunde B.",
          role: "Rider",
          avatar: "TB",
        },
        {
          quote: '"The security features on my account give me total peace of mind."',
          author: "Amara O.",
          role: "Vendor",
          avatar: "AO",
        },
        {
          quote: '"I can reorder my favourite items in two clicks. Unbeatable convenience."',
          author: "Chioma N.",
          role: "Shopper",
          avatar: "CN",
        },
        {
          quote: '"Tracking my active deliveries on the map is incredibly smooth."',
          author: "Ibrahim K.",
          role: "Rider",
          avatar: "IK",
        },
        {
          quote: '"Managing my store inventory from my phone while traveling is a game changer."',
          author: "Femi A.",
          role: "Vendor",
          avatar: "FA",
        },
      ]
    },
  };

  const activeContent =
    pageType === "login" ? content.login : content[role] || content.user;

  const currentTestimonial = activeContent.testimonials[currentSlide];

  // 2. The Auto-Play Logic
  useEffect(() => {
    setCurrentSlide(0);
  }, [role]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(
        (prevSlide) => (prevSlide + 1) % activeContent.testimonials.length,
      );
    }, 5000);

    return () => clearInterval(timer);
  }, [currentSlide, activeContent.testimonials.length]);

  const handleDotClick = (index) => {
    setCurrentSlide(index);
  };

  return (
    <>
      <div className="brand-panel">
        <div className="glow-1"></div>
        <div className="glow-2"></div>

        {/* Dynamic Banner Text */}
        <div className="banner-content">
          <h2 className="banner-title">
            {activeContent.title}
            <span>{activeContent.highlight}</span>
          </h2>
          <p className="banner-sub">{activeContent.sub}</p>

          <div className="feature-list">
            {activeContent.features.map((feature, index) => (
              <div className="feature-item" key={index}>
                <div className="feature-icon">✓</div>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial Carousel */}
        <div className="testimonial-box">
          {/* 👇 Add a key to force the fade animation on text change */}
          <div key={currentSlide} className="animate-fade">
            <p className="quote-text">{currentTestimonial.quote}</p>
            <div className="author-info">
              <div className="author-profile">
                <div className="avatar-initial">
                  {currentTestimonial.avatar}
                </div>
                <div>
                  <div className="author-name">{currentTestimonial.author}</div>
                  <div className="author-role">{currentTestimonial.role}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Dots (Now clickable!) */}
          <div className="carousel-nav">
            {activeContent.testimonials.map((_, index) => (
              <span
                key={index}
                className={`dot ${currentSlide === index ? "active" : ""}`}
                onClick={() => handleDotClick(index)}
                style={{ cursor: "pointer" }}
              ></span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default LeftContent;
