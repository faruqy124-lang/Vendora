import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../content/Auth.content";

const useLogout = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = useCallback(async (event) => {
    event?.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 1500));
      await logout();
      window.localStorage.removeItem("user");
      navigate("/login", {
        replace: true,
        state: { message: "Logged out successfully" },
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, logout, navigate]);

  return { isLoading, handleLogout };
};

export default useLogout;
