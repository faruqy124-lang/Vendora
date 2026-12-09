import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes, FaExclamationTriangle } from "react-icons/fa";
import "./ToastNotifications.css";

const ToastContext = createContext(null);
const icons = {
  error: FaExclamationCircle,
  success: FaCheckCircle,
  warning: FaExclamationTriangle,
  info: FaInfoCircle,
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.map((toast) => toast.id === id ? { ...toast, leaving: true } : toast));
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 250);
  }, []);

  const showToast = useCallback((message, type = "error") => {
    if (typeof message !== "string" || !message.trim()) return;
    const id = ++nextId.current;
    setToasts((current) => [...current, { id, message: message.trim(), type: icons[type] ? type : "info" }]);
    window.setTimeout(() => dismissToast(id), 5000);
  }, [dismissToast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="false">
        {toasts.map(({ id, message, type, leaving }) => {
          const Icon = icons[type];
          return (
            <div key={id} className={`app-toast app-toast--${type}${leaving ? " app-toast--leaving" : ""}`} role="status">
              <Icon className="app-toast__icon" aria-hidden="true" />
              <span className="app-toast__message">{message}</span>
              <button className="app-toast__close" type="button" aria-label="Dismiss notification" onClick={() => dismissToast(id)}><FaTimes aria-hidden="true" /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast must be used within ToastProvider");
  return showToast;
};

export const getApiErrorMessage = (error) => {
  const data = error?.response?.data;
  const message = data?.message ?? data?.error ?? error?.message;
  if (typeof message === "string" && message.trim()) {
    if (!error?.response && error?.request) return "Unable to connect. Check your internet connection and try again.";
    return message.trim();
  }
  if (Array.isArray(message)) return message.filter((item) => typeof item === "string").join(" ");
  return error?.response ? "Something went wrong. Please try again." : "Unable to connect. Check your internet connection and try again.";
};
