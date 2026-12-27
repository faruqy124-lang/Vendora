import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes, FaExclamationTriangle, FaHeart } from "react-icons/fa";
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
  const autoDismissTimers = useRef(new Map());
  const exitTimers = useRef(new Map());

  useEffect(
    () => () => {
      autoDismissTimers.current.forEach((timer) => window.clearTimeout(timer));
      exitTimers.current.forEach((timer) => window.clearTimeout(timer));
      autoDismissTimers.current.clear();
      exitTimers.current.clear();
    },
    [],
  );

  const dismissToast = useCallback((id) => {
    const autoTimer = autoDismissTimers.current.get(id);
    if (autoTimer) window.clearTimeout(autoTimer);
    autoDismissTimers.current.delete(id);
    if (exitTimers.current.has(id)) return;

    setToasts((current) => current.map((toast) => toast.id === id ? { ...toast, leaving: true } : toast));
    const exitTimer = window.setTimeout(() => {
      exitTimers.current.delete(id);
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 250);
    exitTimers.current.set(id, exitTimer);
  }, []);

  const showToast = useCallback((message, type = "error", details = null) => {
    if (typeof message !== "string" || !message.trim()) return;
    const id = ++nextId.current;
    setToasts((current) => [...current, {
      id,
      message: message.trim(),
      type: icons[type] ? type : "info",
      product: details?.product || null,
    }]);
    const autoTimer = window.setTimeout(() => dismissToast(id), 5000);
    autoDismissTimers.current.set(id, autoTimer);
  }, [dismissToast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="false">
        {toasts.map(({ id, message, type, product, leaving }) => {
          const Icon = icons[type];
          return (
            <div key={id} className={`app-toast app-toast--${type}${leaving ? " app-toast--leaving" : ""}`} role="status">
              {product ? (
                <>
                  {product.image && <img className="app-toast__product-image" src={product.image} alt="" />}
                  <div className="app-toast__product-content">
                    <strong className="app-toast__product-name">
                      <FaHeart aria-hidden="true" /> {product.name || "Product"}
                    </strong>
                    <span className="app-toast__message">{message}</span>
                  </div>
                </>
              ) : (
                <>
                  <Icon className="app-toast__icon" aria-hidden="true" />
                  <span className="app-toast__message">{message}</span>
                </>
              )}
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
