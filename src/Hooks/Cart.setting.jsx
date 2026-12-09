import { useState, useEffect, useCallback, useMemo } from "react";
import api from "../services/Api"; // adjust the path to match your project

const CART_EVENT = "cart:updated";

// Tell every mounted useCart() (Header, Dashboard, Cart page) to refetch
const notifyCartChanged = () => window.dispatchEvent(new Event(CART_EVENT));

export const useCart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isloading, setIsLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const res = await api.get("/cart");
      console.log("cart response:", res.data); // check this in the browser console

      const d = res.data;
      const items =
        (Array.isArray(d) && d) ||
        d?.items ||
        d?.cart?.items ||
        d?.data?.items ||
        d?.data?.cart?.items ||
        [];

      setCartItems(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error("Cart fetch failed:", err.response?.data || err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);
  // Load on mount
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Refetch whenever any other component changes the cart
  useEffect(() => {
    window.addEventListener(CART_EVENT, fetchCart);
    return () => window.removeEventListener(CART_EVENT, fetchCart);
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      await api.post("/cart/getCartItem", { productId, quantity });
      notifyCartChanged();
      return { ok: true };
    } catch (err) {
      console.error("Add to cart failed:", err.response?.data || err.message);
      return { ok: false, message: err.response?.data?.message };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    // Instant on screen, then confirm with the server
    setCartItems((prev) =>
      prev.map((i) => (i.product._id === productId ? { ...i, quantity } : i)),
    );
    try {
      await api.put(`/cart/${productId}`, { quantity }); // <- your existing endpoint
      notifyCartChanged();
    } catch (err) {
      console.error(
        "Update quantity failed:",
        err.response?.data || err.message,
      );
      fetchCart(); // roll back to the server's data
    }
  };

  const removeItem = async (productId) => {
    setCartItems((prev) => prev.filter((i) => i.product._id !== productId));
    try {
      await api.delete(`/cart/${productId}`); // <- your existing endpoint
      notifyCartChanged();
    } catch (err) {
      console.error("Remove item failed:", err.response?.data || err.message);
      fetchCart();
    }
  };

  const subtotal = useMemo(
    () => cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0),
    [cartItems],
  );

  return {
    cartItems,
    isloading,
    subtotal,
    addToCart,
    updateQuantity,
    removeItem,
    refreshCart: fetchCart,
  };
};
