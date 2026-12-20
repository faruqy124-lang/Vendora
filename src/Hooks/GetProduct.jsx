import { useCallback, useEffect, useRef, useState } from "react";
import api from "../services/Api";
import { publishDataChange, subscribeDataChanges } from "../services/DataSync";

export default function useProducts(endpoint = "/products/mine") {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const syncSource = useRef({});

  const getProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(endpoint);
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    getProducts();
    return subscribeDataChanges("products", ({ source }) => {
      if (source !== syncSource.current) getProducts();
    });
  }, [getProducts]);

  const publishProductsChanged = useCallback(
    () => publishDataChange("products", syncSource.current),
    [],
  );

  return { products, setProducts, loading, error, publishProductsChanged };
}
