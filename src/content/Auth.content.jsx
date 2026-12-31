// Auth.context.jsx
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { subscribeDataChanges } from "../services/DataSync";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const sessionRequestStarted = useRef(false);

  const clearSession = useCallback(() => {
    setUser(null);
    setSessionChecked(true);
    try {
      window.localStorage.removeItem("user");
    } catch {
      // The server session is invalid even when browser storage is unavailable.
    }
  }, []);

  useEffect(() => {
    // The public landing page does not need account data. Defer session lookup
    // until a route that uses authentication is opened.
    if (pathname === "/" || sessionRequestStarted.current) return;
    sessionRequestStarted.current = true;

    // Authentication is carried by the backend's HTTP-only cookie. Remove the
    // legacy localStorage copy (which may contain an old JWT) without using it
    // to establish the current user.
    try {
      window.localStorage.removeItem("user");
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }

    import("../services/Api")
      .then(({ default: api }) => api.get("/me"))
      .then((res) => {
        setUser(res.data.data ?? null);
        setSessionChecked(true);
      })
      .catch((err) => {
        if ([401, 403].includes(err.response?.status)) {
          setUser(null);
        }
        setSessionChecked(true);
      });
  }, [pathname]);

  const isLoading = pathname !== "/" && !sessionChecked;

  const logout = useCallback(async () => {
    try {
      const { default: api } = await import("../services/Api");
      await api.post("/logout");
    } catch (e) {
      console.error("Logout failed:", e.response?.status, e.message);
    } finally {
      clearSession();
    }
  }, [clearSession]);

  useEffect(
    () =>
      subscribeDataChanges("auth", ({ change } = {}) => {
        if (change?.type !== "session-invalid") return;
        clearSession();
        navigate("/login", { replace: true });
      }),
    [clearSession, navigate],
  );

  useEffect(() => {
    const userId = user?._id;
    if (!userId) return undefined;

    const configuredApiBase = import.meta.env.DEV
      ? "/api/v1"
      : import.meta.env.VITE_API_URL || "/api/v1";
    const apiBase = configuredApiBase.replace(/\/+$/, "");
    const eventsUrl = new URL(`${apiBase}/session-events`, window.location.origin);
    const stream = new EventSource(eventsUrl, { withCredentials: true });
    let lastSessionCheck = 0;
    let checkingSession = false;

    const verifySession = async (force = false) => {
      if (
        !navigator.onLine ||
        checkingSession ||
        (!force && Date.now() - lastSessionCheck < 30_000)
      ) return;
      checkingSession = true;
      lastSessionCheck = Date.now();
      try {
        const { default: api } = await import("../services/Api");
        const response = await api.get("/me");
        if (String(response.data.data?._id) !== String(userId)) {
          clearSession();
          navigate("/login", { replace: true });
        }
      } catch (error) {
        if (error.response?.status === 401) {
          clearSession();
          navigate("/login", { replace: true });
        }
      } finally {
        checkingSession = false;
      }
    };

    const handleAccountDeleted = () => {
      stream.close();
      // Reuse logout so this browser's HttpOnly cookie is expired by the server.
      void logout();
      navigate("/login", {
        replace: true,
        state: { message: "This account was deleted." },
      });
    };

    stream.addEventListener("account-deleted", handleAccountDeleted);
    stream.onerror = () => verifySession();
    const handleOnline = () => verifySession(true);
    window.addEventListener("online", handleOnline);

    return () => {
      stream.removeEventListener("account-deleted", handleAccountDeleted);
      stream.close();
      window.removeEventListener("online", handleOnline);
    };
  }, [user?._id, clearSession, logout, navigate]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading: isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
