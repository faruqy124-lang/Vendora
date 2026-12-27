import api from "../services/Api";

export const getWishlist = async (config = {}) => {
  const response = await api.get("/wishlist", config);
  return response.data.wishlist || [];
};

export const addToWishlist = (productId) =>
  api.post(`/wishlist/${productId}`);

export const removeFromWishlist = (productId) =>
  api.delete(`/wishlist/${productId}`);

export const checkWishlist = async (productId) => {
  const response = await api.get(`/wishlist/${productId}/check`);
  return Boolean(response.data.inWishlist);
};
