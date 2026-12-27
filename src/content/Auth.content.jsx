// Auth.context.jsx
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const { pathname } = useLocation();
  const [user, setUser] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const sessionRequestStarted = useRef(false);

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
      .catch(() => {
        setUser(null);
        setSessionChecked(true);
      });
  }, [pathname]);

  const isLoading = pathname !== "/" && !sessionChecked;

  

  const logout = async () => {
    try { await api.post("/logout"); } catch (e) { console.log(e); }
    setUser(null);
    localStorage.removeItem("user");   // moved here (bug #40)
  };

  return (
      <AuthContext.Provider value={{ user, setUser, loading: isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
