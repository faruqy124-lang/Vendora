import { useEffect, useState } from "react";
import api from "../../services/Api";

export default function useProducts(endpoint = "/products/mine") {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getProducts = async () => {
      setLoading(true);
      try {
        const res = await api.get(endpoint);
        setProducts(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    getProducts();
  }, [endpoint]);

  return { products, setProducts, loading, error };
}