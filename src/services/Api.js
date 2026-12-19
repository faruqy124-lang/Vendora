import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.DEV
    ? "/api/v1"
    : import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  console.log(
    `➡️ REQUEST: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
  );
  return config;
});

api.interceptors.response.use(
  (res) => {
    console.log(`✅ RESPONSE ${res.status}: ${res.config.url}`, res.data);
    return res;
  },
  (err) => {
    console.log(
      `❌ ERROR ${err.response?.status ?? "no response"}: ${err.config?.url}`,
      err.response?.data || err.message,
    );
    return Promise.reject(err);
  },
);

export default api;
