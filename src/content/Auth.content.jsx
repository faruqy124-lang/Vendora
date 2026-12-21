// Auth.context.jsx
import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/Api";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    // Authentication is carried by the backend's HTTP-only cookie. Remove the
    // legacy localStorage copy (which may contain an old JWT) without using it
    // to establish the current user.
    try {
      window.localStorage.removeItem("user");
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }

    api.get("/me")
      .then((res) => { if (!cancelled) setUser(res.data.data ?? null); })
      .catch(() => { if (!cancelled) setUser(null); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };  // stop setState on unmounted
  }, []);

  

  const logout = async () => {
    try { await api.post("/logout"); } catch (e) { console.log(e); }
    setUser(null);
    localStorage.removeItem("user");   // moved here (bug #40)
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
