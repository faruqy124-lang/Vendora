import { Link, useNavigate } from "react-router";
import logo from "../assets/logo.png";
import "./Auth.css";
import { FaApple, FaArrowLeft, FaEye, FaEyeSlash, FaGoogle } from "react-icons/fa";
import { useState } from "react";
import api from "../services/Api";
import LeftContent from "./LeftContent";
import { useAuth } from "../content/Auth.content";
import { getApiErrorMessage, useToast } from "../components/ToastNotifications";

const Login = ({ role }) => {
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const [isloading, setisloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { setUser } = useAuth();
  const showToast = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isloading) return;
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

      localStorage.setItem("user", JSON.stringify(user));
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
    } catch (error) {
      console.log(error);
      showToast(getApiErrorMessage(error), "error");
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
                  {showPassword ? <FaEyeSlash className="eye-icon" /> : <FaEye className="eye-icon" />}
                  </button>
                </div>

                <div className="divider">
                  <span>Or with email</span>
                </div>

                {/* <!-- Social Quick Logins --> */}
                <div className="social-group">
                  <button className="btn-social" type="button">
                    {<FaGoogle />}
                    Google
                  </button>
                  <button className="btn-social" type="button">
                    {<FaApple />}
                    Apple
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
                  disabled={isloading}
                  id="btnSubmit"
                >
                  {isloading ? (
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
    </>
  );
};

export default Login;
