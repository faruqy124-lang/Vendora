import { useState, useEffect, useCallback, useRef } from "react";

// Works for customer, vendor and admin: just pass the matching fetcher.
//   useOrders(getMyOrders)       -> customer page
//   useOrders(getVendorOrders)   -> vendor dashboard
//   useOrders(getAllOrders)      -> admin dashboard
export const useOrders = (fetcher, status) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Keep the latest fetcher without re-triggering the effect on every render
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await fetcherRef.current(status);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    setLoading(true);
    refresh();
  }, [refresh]);

  // Swap one updated order into the list without refetching everything
  const replaceOrder = useCallback((updated) => {
    setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
  }, []);

  return { orders, loading, error, refresh, replaceOrder };
};
