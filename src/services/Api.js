import axios from "axios";
// import { publishDataChange } from "./DataSync";

const api = axios.create({
  baseURL: import.meta.env.DEV
    ? "/api/v1"
    : import.meta.env.VITE_API_URL || "/api/v1",
  timeout: 20000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export default api;
