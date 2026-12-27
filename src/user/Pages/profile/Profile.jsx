import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/Api";
import { CalendarDays, LogOut, Mail, Phone, Trash2, UserRound, X } from "lucide-react";
import { useAuth } from "../../../content/Auth.content";
import useLogout from "../../../Hooks/useLogout";
import { useToast } from "../../../components/ToastNotifications";
import "./Profile.css";

const fullNameFor = (user) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim();

const initialsFor = (user) => {
  const first = user?.firstName?.trim()?.[0];
  const last = user?.lastName?.trim()?.[0];
  if (first && last) return `${first}${last}`.toUpperCase();
  if (first) return first.toUpperCase();
  return user?.email?.trim()?.[0]?.toUpperCase() || "U";
};

const formatCreatedAt = (value) => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
};

const Profile = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { isLoading: isLoggingOut, handleLogout } = useLogout();
  const fullName = fullNameFor(user);
  const status = user?.status
    ? String(user.status)
        .replaceAll("_", " ")
        .replace(/^\w/, (letter) => letter.toUpperCase())
    : "Not provided";

  const confirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete("/deleteAccount");
      setShowDeleteConfirmation(false);
      setUser(null);
      try {
        window.localStorage.removeItem("user");
      } catch {
        // The account and session were deleted even if browser storage is unavailable.
      }
      showToast("Your account was deleted successfully.", "success");
      navigate("/login", { replace: true });
    } catch (error) {
      showToast(
        error.response?.data?.message || "Could not delete your account. Please try again.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="profile-page">
      <header className="profile-page__heading">
        <div>
          <span className="profile-page__eyebrow">ACCOUNT</span>
          <h1>Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>
        <button
          type="button"
          className={`profile-page__logout-button${isLoggingOut ? " is-loading" : ""}`}
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? <span className="spinner" aria-hidden="true" /> : <LogOut size={16} />}
          {isLoggingOut ? "Logging out…" : "Log out"}
        </button>
      </header>

      <section className="profile-card" aria-labelledby="profile-card-title">
        <div className="profile-card__hero">
          <div
            className="profile-card__avatar"
            aria-label={`${initialsFor(user)} initials`}
          >
            {initialsFor(user)}
          </div>
          <div className="profile-card__identity">
            <span className="profile-card__label">PERSONAL PROFILE</span>
            <h2 id="profile-card-title">{fullName || "Name not available"}</h2>
            <p>{user?.email || "Email not available"}</p>
          </div>
          {/* <div
            className={`profile-card__status${user?.status ? " is-known" : " is-unknown"}`}
          >
            <span className="profile-card__status-dot" aria-hidden="true" />
            <span>Account status</span>
            <strong>{status}</strong>
          </div> */}
        </div>

        <div className="profile-card__divider" />

        <div className="profile-details">
          <div className="profile-details__item">
            <span className="profile-details__icon">
              <UserRound size={17} />
            </span>
            <div>
              <span className="profile-details__label">Full name</span>
              <strong>{fullName || "Not available"}</strong>
            </div>
          </div>
          <div className="profile-details__item">
            <span className="profile-details__icon">
              <Mail size={17} />
            </span>
            <div>
              <span className="profile-details__label">Email address</span>
              <strong>{user?.email || "Not available"}</strong>
            </div>
          </div>
          <div className="profile-details__item">
            <span className="profile-details__icon">
              <Phone size={17} />
            </span>
            <div>
              <span className="profile-details__label">Phone number</span>
              <strong>{user?.phoneNo || "Not available"}</strong>
            </div>
          </div>
          <div className="profile-details__item">
            <span className="profile-details__icon">
              <CalendarDays size={17} />
            </span>
            <div>
              <span className="profile-details__label">Member since</span>
              <strong>{formatCreatedAt(user?.createdAt)}</strong>
            </div>
          </div>
        </div>
      </section>

      <section
        className="profile-delete"
        aria-labelledby="profile-delete-title"
      >
        <div className="profile-delete__icon">
          <Trash2 size={19} />
        </div>
        <div className="profile-delete__copy">
          <h2 id="profile-delete-title">Delete Account</h2>
          <p>
            Deleting your account may permanently remove your account
            information and associated data.
          </p>
        </div>
        <button
          type="button"
          className="profile-delete__button"
          onClick={() => setShowDeleteConfirmation(true)}
        >
          Delete Account
        </button>
      </section>

      {showDeleteConfirmation && (
        <div
          className="profile-modal-backdrop"
          onMouseDown={() => !isDeleting && setShowDeleteConfirmation(false)}
        >
          <section
            className="profile-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="profile-modal__close"
              aria-label="Close dialog"
              onClick={() => !isDeleting && setShowDeleteConfirmation(false)}
              disabled={isDeleting}
            >
              <X size={18} />
            </button>
            <div className="profile-modal__icon">
              <Trash2 size={21} />
            </div>
            <h2 id="profile-modal-title">Delete Account?</h2>
            <p>
              Are you sure you want to delete your account? This action may
              permanently remove your account and associated information.
            </p>
            <div className="profile-modal__actions">
              <button
                type="button"
                className="profile-modal__cancel"
                onClick={() => setShowDeleteConfirmation(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="profile-modal__confirm"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting…" : "Delete Account"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
};

export default Profile;
