import { Link, useNavigate } from "react-router";
import logo from "../assets/logo.png";
import "./Auth.css";
import {
  FaApple,
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaGoogle,
} from "react-icons/fa";
import { useState, useCallback, useEffect } from "react";
import api from "../services/Api";
import LeftContent from "./LeftContent";
import { useAuth } from "../content/Auth.content";
import { useToast } from "../components/ToastNotifications";
import SocialAuthComingSoonModal from "./SocialAuthComingSoonModal";

const Login = ({ role }) => {
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const [isloading, setisloading] = useState(false);
  const [retryAfter, setRetryAfter] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [socialProvider, setSocialProvider] = useState(null);
  const closeSocialModal = useCallback(() => setSocialProvider(null), []);

  useEffect(() => {
    if (retryAfter <= 0) return undefined;
    const timer = window.setTimeout(
      () => setRetryAfter((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [retryAfter]);

  const navigate = useNavigate();
  const { setUser } = useAuth();
  const showToast = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isloading || retryAfter > 0) return;
    setisloading(true);

    try {
      const res = await api.post("/LoginUser", { email, password });

      const loadMessage = location.state?.message;

      console.log(loadMessage);

      const user = res.data.data; // { _id, firstName, email }
      if (!user) {
        console.log("No user in response");
        showToast("The server did not return a user account.", "error");
        return;
      }
      setUser(user);

      const routes = {
        user: "/dashboard",
        vendor: "/vendor/dashboard",
        rider: "/rider/dashboard",
        admin: "/admin/dashboard",
      };
      setTimeout(() => {
        navigate(
          routes[user.role] || "/dashboard",
          { replace: true },
          {
            state: { message: "Login successful!" },
          },
        );
      }, 1500);
    } catch (err) {
      if (!err.response) {
        showToast("Network problem. Please check your connection and try again.", "error");
        return;
      }
      if (err.response.status === 429) {
        const retrySeconds = Number(err.response.data?.retryAfter);
        setRetryAfter(
          Number.isFinite(retrySeconds) && retrySeconds > 0
            ? Math.ceil(retrySeconds)
            : 900,
        );
        showToast("Too many attempts", "error");
        return;
      }
      showToast(err.response.data?.message || "Login failed.", "error");
    } finally {
      setisloading(false); // button works again after an error
    }
  };

  return (
    <>
      <title>VENDORA — Login</title>

      <div className="container-body animate-slide-down">
        <div className="login-container">
          {<LeftContent pageType="Flogin" />}

          {/* <!-- RIGHT PANEL: Interactive Form --> */}
          <div className="form-panel">
            <div>
              {/* <!-- Top Navigation Header --> */}
              <div className="top-nav">
                <Link to="/" className="brand-logo">
                  <div className="logo-icon">
                    <img src={logo} alt="Vendora Logo" className="logo" />
                  </div>
                  <div className="brand-text">
                    VEND<span>ORA</span>
                  </div>
                </Link>
                <Link to="/" className="btn-back">
                  {<FaArrowLeft className="back-icon" />}
                  Back to Home
                </Link>
              </div>

              {/* <!-- Form Heading --> */}
              <div className="form-header">
                <h1 className="form-title">Welcome back</h1>
                <p className="form-subtitle">
                  Log in to your VENDORA account to continue.
                </p>
              </div>

              {/* <!-- LoginForm --> */}
              <form id="loginForm" onSubmit={handleLogin}>
                {/* <!-- Email Floating Group --> */}
                <div className="floating-group">
                  <input
                    type="email"
                    id="emailInput"
                    className="floating-input"
                    placeholder=" "
                    required
                    value={email}
                    onChange={(e) => {
                      const value = e.target.value;
                      setemail(value);
                    }}
                  />
                  <label for="emailInput" className="floating-label">
                    Email address
                  </label>
                </div>

                {/* <!-- Password Floating Group --> */}
                <div className="floating-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="passwordInput"
                    className="floating-input"
                    placeholder=" "
                    required
                    value={password}
                    onChange={(e) => {
                      const value = e.target.value;
                      setpassword(value);
                    }}
                  />
                  <label for="passwordInput" className="floating-label">
                    Password
                  </label>
                  <button
                    type="button"
                    className="input-icon-btn"
                    aria-label={
                      showPassword ? "Hide Password" : "Show Password"
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)} // <-- add this
                  >
                    {showPassword ? (
                      <FaEyeSlash className="eye-icon" />
                    ) : (
                      <FaEye className="eye-icon" />
                    )}
                  </button>
                </div>

                <div className="divider">
                  <span>Or with email</span>
                </div>

                {/* <!-- Social Quick Logins --> */}
                <div className="social-group">
                  <button
                    className="btn-social"
                    type="button"
                    onClick={() => setSocialProvider("google")}
                  >
                    <FaGoogle aria-hidden="true" />
                    Continue with Google
                  </button>
                  <button
                    className="btn-social"
                    type="button"
                    onClick={() => setSocialProvider("apple")}
                  >
                    <FaApple aria-hidden="true" />
                    Continue with Apple
                  </button>
                </div>

                {/* <!-- Options Row --> */}
                <div className="form-options">
                  <label className="remember-me">
                    <input type="checkbox" />
                    Remember me
                  </label>
                  <a href="javascript:void(0)" className="forgot-link">
                    Forgot password?
                  </a>
                </div>

                {/* <!-- Submit Button --> */}
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isloading || retryAfter > 0}
                  id="btnSubmit"
                >
                  {retryAfter > 0 ? (
                    <span>Try again in {retryAfter}s</span>
                  ) : isloading ? (
                    <>
                      <span className="spinner"></span>
                      Logging in
                    </>
                  ) : (
                    <span id="btnText">Log in</span>
                  )}
                </button>
              </form>
            </div>

            {/* <!-- Footer Signup Switch --> */}
            <div className="form-footers">
              Don't have an account? <Link to="/signup">Create one here</Link>
            </div>
          </div>
        </div>
      </div>
      {socialProvider && (
        <SocialAuthComingSoonModal
          provider={socialProvider}
          onClose={closeSocialModal}
        />
      )}
    </>
  );
};

export default Login;
