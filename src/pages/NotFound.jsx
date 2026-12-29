import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Compass, Home, Search } from "lucide-react";
import { useAuth } from "../content/Auth.content";
import "./NotFound.css";
import logo from "../assets/logo2.png";

const dashboardForRole = {
  user: "/dashboard",
  vendor: "/vendor/dashboard",
  rider: "/rider/dashboard",
  admin: "/admin/dashboard",
};

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const destination = dashboardForRole[user?.role] || "/";
  const returnLabel = user ? "Return to dashboard" : "Return home";

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate(destination, { replace: true });
  };

  return (
    <main className="not-found-page">
      <div className="not-found-page__ambient not-found-page__ambient--one" aria-hidden="true" />
      <div className="not-found-page__ambient not-found-page__ambient--two" aria-hidden="true" />

      <header className="not-found-page__topbar">
        <Link className="not-found-page__brand" to="/" aria-label="Vendora home">
          <span className="not-found-page__brand-mark">
            <img src={logo} alt="" />
          </span>
          <span>VEND<span>ORA</span></span>
        </Link>
        <span className="not-found-page__top-note">A marketplace for good finds</span>
      </header>

      <section className="not-found-page__content" aria-labelledby="not-found-title">
        <div className="not-found-page__illustration" aria-hidden="true">
          <span className="not-found-page__orbit not-found-page__orbit--one" />
          <span className="not-found-page__orbit not-found-page__orbit--two" />
          <span className="not-found-page__number">404</span>
          <span className="not-found-page__search"><Search size={37} strokeWidth={1.8} /></span>
          <span className="not-found-page__spark not-found-page__spark--one" />
          <span className="not-found-page__spark not-found-page__spark--two" />
          <span className="not-found-page__spark not-found-page__spark--three" />
        </div>

        <div className="not-found-page__copy">
          <span className="not-found-page__eyebrow"><span /> PAGE NOT FOUND</span>
          <h1 id="not-found-title">Looks like this page wandered off.</h1>
          <p>
            We couldn’t find the page you were looking for. The link may be old,
            or the address may have a small typo.
          </p>
          <div className="not-found-page__actions">
            <Link className="not-found-page__primary" to={destination}>
              <Home size={17} aria-hidden="true" />
              {returnLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <button className="not-found-page__secondary" type="button" onClick={goBack}>
              <ArrowLeft size={16} aria-hidden="true" /> Go back
            </button>
          </div>
          <span className="not-found-page__help">Need a fresh start? Use the home button to find your way around.</span>
        </div>
      </section>

      <footer className="not-found-page__footer">
        <span>© VENDORA</span>
        <span className="not-found-page__footer-dot" aria-hidden="true" />
        <span>Let’s get you back on track.</span>
      </footer>
    </main>
  );
};

export default NotFound;
