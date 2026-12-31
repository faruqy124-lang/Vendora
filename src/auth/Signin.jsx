import { Link, useNavigate } from "react-router";
import logo from "../assets/logo.png";
import "./Auth.css";
import {
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaBicycle,
  FaCarSide,
  FaMotorcycle,
  FaShuttleVan,
  FaTruck,
  FaGoogle,
  FaApple,
} from "react-icons/fa";
import { useCallback, useEffect, useState } from "react";
import api from "../services/Api";
import { publishDataChange } from "../services/DataSync";
import LeftContent from "./LeftContent";
import { useAuth } from "../content/Auth.content";
import { useToast } from "../components/ToastNotifications";
import SocialAuthComingSoonModal from "./SocialAuthComingSoonModal";

const Signin = () => {
  const vehicleOptions = [
    { name: "Motorcycle", detail: "Quick city deliveries", Icon: FaMotorcycle },
    { name: "Bicycle", detail: "Short local routes", Icon: FaBicycle },
    { name: "Car", detail: "Comfortable everyday trips", Icon: FaCarSide },
    { name: "Van", detail: "Room for larger orders", Icon: FaShuttleVan },
    { name: "Truck", detail: "For larger deliveries", Icon: FaTruck },
  ];
  const [role, setRole] = useState("user");

  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setbusinessAddress] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [licenseNumber, setlicenseNumber] = useState("");

  const [firstName, setfirstName] = useState("");
  const [lastName, setlastName] = useState("");
  const [email, setemail] = useState("");
  const [phoneNo, setphoneNo] = useState("");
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

  const handelSubmit = async (e) => {
    e.preventDefault();

    if (role === "rider" && !vehicleType) {
      showToast("Please select a vehicle type.", "warning");
      return;
    }

    if (isloading || retryAfter > 0) return; // Prevent repeat submissions while loading or rate limited
    setisloading(true);

    if (!firstName.trim()) {
      return; // Stop here. The JSX will show the error because submitted is now true.
    }
    if (
      FirstNameError ||
      LastNameError ||
      PhoneError ||
      EmailError ||
      PasswordError
    ) {
      return;
    }

    console.log("action is fired");

    const userData = {
      firstName,
      lastName,
      email,
      phoneNo,
      password,
      role,
      ...(role === "vendor" && { businessName, businessAddress }),
      ...(role === "rider" && { vehicleType, licenseNumber }),
    };

    try {
      console.log("2. about to call api.post");
      const res = await api.post("/registerUser", userData);
      publishDataChange("users");
      console.log(res.status);

      console.log(res.data);

      const newUser = res.data.data;
      if (newUser) {
        setUser(newUser);
      }

      setTimeout(() => {
        navigate("/dashboard", {
          state: { userData: res.data, replace: true },
        });
      }, 1500);
    } catch (err) {
      if (!err.response) {
        showToast(
          "Network problem. Your account may have been created. Try logging in before signing up again.",
          "error",
        );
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
      showToast(err.response.data?.message || "Failed to create account.", "error");
    } finally {
      setisloading(false);
    }
  };

  const [
    trimmedFirst,
    trimmedLast,
    trimmedBusinessName,
    trimmedBusinessAddress,
  ] = [
    firstName.trim(),
    lastName.trim(),
    businessName.trim(),
    businessAddress.trim(),
  ];

  let FirstNameError =
    trimmedFirst.length > 0 && trimmedFirst.length < 3
      ? "First name must be at least 3 characters"
      : "";

  if (/\d/.test(trimmedFirst)) {
    FirstNameError = "First name cannot contain numbers";
  }

  let LastNameError =
    trimmedLast.length > 0 && trimmedLast.length < 3
      ? "First name must be at least 3 characters"
      : "";

  if (/\d/.test(trimmedLast)) {
    LastNameError = "First name cannot contain numbers";
  }

  let bussinessNameError =
    trimmedBusinessName.length > 0 && trimmedBusinessName.length < 3
      ? "Business name must be at least 3 characters"
      : "";

  if (/\d/.test(trimmedBusinessName)) {
    bussinessNameError = "Business name cannot contain numbers";
  }

  let businessAddressError =
    trimmedBusinessAddress.length > 0 && trimmedBusinessAddress.length < 3
      ? "Business address must be at least 3 characters"
      : "";

  if (/\d/.test(trimmedBusinessAddress)) {
    businessAddressError = "Business address cannot contain numbers";
  }

  const trimmedPhone = phoneNo.trim();
  const trimmedEmail = email.trim();

  let PhoneError = "";
  if (trimmedPhone.length === 0) {
    PhoneError = "";
  } else if (trimmedPhone.length < 11) {
    PhoneError = "Phone number must be 11 digits";
  } else if (trimmedPhone.length > 11) {
    PhoneError = "Phone number must not be greater than 11 digits";
  } else {
    PhoneError = ""; // This means exactly 11 digits were typed. No error!
  }

  let EmailError = "";

  if (trimmedEmail.length === 0) {
    EmailError = "";
  } else if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
    EmailError = "Please enter a valid email address";
  } else {
    EmailError = ""; // Email is perfect
  }

  const trimedPassword = password.trim();
  let PasswordError = "";

  if (trimedPassword.length === 0) {
    PasswordError = "";
  } else if (trimedPassword.length < 8) {
    PasswordError = "Password must be at least 8 characters";
  } else if (!/[A-Z]/.test(trimedPassword)) {
    PasswordError = "Password must contain an uppercase letter";
  } else if (!/[a-z]/.test(trimedPassword)) {
    PasswordError = "Password must contain a lowercase letter";
  } else {
    PasswordError = ""; // Password is strong!
  }
  return (
    <>
      <title>VENDORA — Sign Up</title>

      <div className="container-body animate-slide-down">
        <div className="login-container">
          {<LeftContent role={role} key={role} />}

          {/* <!-- RIGHT PANEL: Interactive Form --> */}
          <div className="form-panel  animate-slide-down">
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
              <div key={role} className="form-header animate-slide-down">
                <h1 className="form-title">
                  {role === "user" && "Create Your Account."}
                  {role === "vendor" && "Become a Vendor."}
                  {role === "rider" && "Join as a Rider."}
                </h1>
                <p className="form-subtitle">
                  {role === "user" &&
                    "Join Vendora and start your shopping journey."}
                  {role === "vendor" &&
                    "Set up your store and start selling today."}
                  {role === "rider" && "Sign up to deliver packages and earn."}
                </p>
              </div>

              <div className="pill-group">
                <button
                  type="button"
                  className={`pill-btn ${role === "user" ? "active" : ""}`}
                  onClick={() => setRole("user")}
                >
                  Shopping
                </button>
                <button
                  type="button"
                  className={`pill-btn ${role === "vendor" ? "active" : ""}`}
                  onClick={() => setRole("vendor")}
                >
                  Vendor
                </button>
                {/* <button
                  type="button"
                  className={`pill-btn ${role === "rider" ? "active" : ""}`}
                  onClick={() => setRole("rider")}
                >
                  Rider
                </button> */}
              </div>
              {/* <!-- LoginForm --> */}
              <form id="loginForm" onSubmit={handelSubmit}>
                {/* Input user name */}

                <div className="user-id">
                  <div className="floating-group">
                    <input
                      type="text"
                      id="inputFirstname"
                      className="floating-input"
                      placeholder=" "
                      required
                      value={firstName}
                      onChange={(e) => {
                        const value = e.target.value;
                        setfirstName(value);
                      }}
                    />
                    <label for="emailInput" className="floating-label">
                      First name
                    </label>
                    {FirstNameError && (
                      <ul className="outlog">{FirstNameError}</ul>
                    )}
                  </div>
                  <div className="floating-group">
                    <input
                      type="text"
                      id="emailInput"
                      className="floating-input"
                      placeholder=" "
                      required
                      value={lastName}
                      onChange={(e) => setlastName(e.target.value)}
                    />
                    <label for="emailInput" className="floating-label">
                      Last Name
                    </label>
                    {LastNameError && (
                      <ul className="outlog">{LastNameError}</ul>
                    )}
                  </div>
                </div>
                {/* <!-- Email Floating Group --> */}
                <div className="user-id">
                  <div className="floating-group">
                    <input
                      type="text"
                      id="emailInput"
                      className="floating-input"
                      placeholder=" "
                      required
                      value={phoneNo}
                      onChange={(e) => setphoneNo(e.target.value)}
                    />
                    <label for="emailInput" className="floating-label">
                      Phone Number
                    </label>
                    {PhoneError && <ul className="outlog">{PhoneError}</ul>}
                  </div>

                  <div className="floating-group">
                    <input
                      type="email"
                      id="emailInput"
                      className="floating-input"
                      placeholder=" "
                      required
                      value={email}
                      onChange={(e) => setemail(e.target.value)}
                    />
                    <label for="emailInput" className="floating-label">
                      Email address
                    </label>
                    {EmailError && <ul className="outlog">{EmailError}</ul>}
                  </div>
                </div>

                {/* 👇 This only shows up if they click "Vendor" */}
                {role === "vendor" && (
                  <div>
                    <div className="floating-group">
                      <input
                        type="text"
                        className="floating-input"
                        placeholder=" "
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                      />
                      <label className="floating-label">
                        Business / Store Name
                      </label>
                      {bussinessNameError && (
                        <ul className="outlog">{bussinessNameError}</ul>
                      )}
                    </div>

                    <div className="floating-group">
                      <input
                        type="text"
                        className="floating-input"
                        placeholder=" "
                        required
                        value={businessAddress}
                        onChange={(e) => setbusinessAddress(e.target.value)}
                      />
                      <label className="floating-label">Business Address</label>
                      {businessAddressError && (
                        <ul className="outlog">{businessAddressError}</ul>
                      )}
                    </div>
                  </div>
                )}

                {/*  This only shows up if they click "Rider" */}
                {role === "rider" && (
                  <div className="rider-registration">
                    <div className="vehicle-picker">
                      <div className="vehicle-picker__heading">
                        <span className="vehicle-picker__title">Choose your vehicle</span>
                        <span className="vehicle-picker__hint">Select one option</span>
                      </div>
                      <div className="vehicle-picker__grid">
                        {vehicleOptions.map(({ name, detail, Icon }) => (
                          <button
                            key={name}
                            type="button"
                            className={`vehicle-card${vehicleType === name ? " is-selected" : ""}`}
                            aria-pressed={vehicleType === name}
                            onClick={() => setVehicleType(name)}
                          >
                            <Icon className="vehicle-card__icon" aria-hidden="true" />
                            <span className="vehicle-card__name">{name}</span>
                            <span className="vehicle-card__detail">{detail}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="floating-group">
                      <input
                        type="text"
                        className="floating-input"
                        placeholder=" "
                        required
                        value={licenseNumber}
                        onChange={(e) => setlicenseNumber(e.target.value)}
                      />
                      <label className="floating-label">Licences Number</label>
                    </div>
                  </div>
                )}

                {/* <!-- Password Floating Group --> */}
                <div className="floating-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="passwordInput"
                    className="floating-input"
                    placeholder=" "
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setpassword(e.target.value)}
                  />
                  <label for="passwordInput" className="floating-label">
                    Password
                  </label>
                  {PasswordError && <ul className="outlog">{PasswordError}</ul>}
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

                {/* <!-- Submit Button --> */}
                <button
                  type="submit"
                  key={role}
                  className="btn-submit animate-slide-down"
                  disabled={isloading || retryAfter > 0}
                  id="btnSubmit"
                >
                  {retryAfter > 0 ? (
                    <span>Try again in {retryAfter}s</span>
                  ) : isloading ? (
                    <>
                      <span className="spinner"></span>
                      {role === "user" && "Creating Account"}
                      {role === "vendor" && "Opening Store"}
                      {role === "rider" && "Submitting Application"}
                    </>
                  ) : (
                    <span id="btnText">
                      {role === "user" && "Create Account"}
                      {role === "vendor" && "Open Store"}
                      {role === "rider" && "Apply to Ride"}
                    </span>
                  )}
                </button>
              </form>

              <div className="form-footers">
                Already have an account <Link to="/login">Login</Link>
              </div>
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

export default Signin;
