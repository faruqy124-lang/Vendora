import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import api from "../services/Api";
import { publishDataChange, subscribeDataChanges } from "../services/DataSync";

const notifyCartChanged = (change = null) =>
  publishDataChange("cart", null, change);

const getCartItems = (data) =>
  (Array.isArray(data) && data) ||
  data?.items ||
  data?.cart?.items ||
  data?.data?.items ||
  data?.data?.cart?.items ||
  [];

const getRequestErrorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.request
    ? "Unable to connect. Check your internet connection and try again."
    : error?.message || "Please try again.");

export const useCart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isloading, setIsLoading] = useState(true);
  const cartItemsRef = useRef([]);
  const fetchSequenceRef = useRef(0);
  const mutationVersionRef = useRef(0);
  const pendingRemovalsRef = useRef(new Set());

  const replaceCartItems = useCallback((nextOrUpdater) => {
    const next =
      typeof nextOrUpdater === "function"
        ? nextOrUpdater(cartItemsRef.current)
        : nextOrUpdater;
    cartItemsRef.current = next;
    setCartItems(next);
  }, []);

  const fetchCart = useCallback(async () => {
    const requestId = ++fetchSequenceRef.current;
    const mutationVersion = mutationVersionRef.current;
    try {
      const res = await api.get("/cart");
      const items = getCartItems(res.data);

      // Ignore requests that started before a newer fetch or local mutation.
      if (
        requestId === fetchSequenceRef.current &&
        mutationVersion === mutationVersionRef.current
      ) {
        replaceCartItems(Array.isArray(items) ? items : []);
      }
    } catch (err) {
      console.error("Cart fetch failed:", err.response?.data || err.message);
    } finally {
      if (requestId === fetchSequenceRef.current) setIsLoading(false);
    }
  }, [replaceCartItems]);
  // Load on mount
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Refetch whenever any other component changes the cart
  useEffect(() => {
    return subscribeDataChanges("cart", ({ change } = {}) => {
      if (change?.type === "remove-item" && change.productId) {
        mutationVersionRef.current += 1;
        replaceCartItems((items) =>
          items.filter((item) => item.product?._id !== change.productId),
        );
        return;
      }

      fetchCart();
    });
  }, [fetchCart, replaceCartItems]);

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
    mutationVersionRef.current += 1;
    replaceCartItems((prev) =>
      prev.map((i) => (i.product._id === productId ? { ...i, quantity } : i)),
    );
    try {
      await api.patch(`/cart/${productId}`, { quantity });
      notifyCartChanged();
    } catch (err) {
      console.error(
        "Update quantity failed:",
        err.response?.data || err.message,
      );
      await fetchCart(); // roll back to the server's data
      return { ok: false, message: getRequestErrorMessage(err) };
    }
    return { ok: true };
  };

  const removeItem = async (productId) => {
    if (pendingRemovalsRef.current.has(productId)) return { ok: true };
    pendingRemovalsRef.current.add(productId);

    const previousItems = cartItemsRef.current;
    const originalIndex = previousItems.findIndex(
      (item) => item.product?._id === productId,
    );
    const removedItem = originalIndex >= 0 ? previousItems[originalIndex] : null;
    mutationVersionRef.current += 1;
    replaceCartItems((items) =>
      items.filter((item) => item.product?._id !== productId),
    );

    try {
      await api.delete(`/cart/${productId}`);
      notifyCartChanged({ type: "remove-item", productId });
      return { ok: true };
    } catch (err) {
      console.error("Remove item failed:", err.response?.data || err.message);
      mutationVersionRef.current += 1;
      if (removedItem) {
        replaceCartItems((items) => {
          if (items.some((item) => item.product?._id === productId)) return items;
          const restored = [...items];
          restored.splice(Math.min(originalIndex, restored.length), 0, removedItem);
          return restored;
        });
      }
      await fetchCart();
      return { ok: false, message: getRequestErrorMessage(err) };
    } finally {
      pendingRemovalsRef.current.delete(productId);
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
