import axios from "axios";
import { clearData, getToken } from "../utils/authStorage";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 from /auth/login simply means "wrong password" – only treat other 401s as an expired session.
const isAuthEndpoint = (url = "") => url.includes("/auth/login") || url.includes("/auth/register");

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isAuthEndpoint(error.config?.url)) {
      clearData();
      window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export default api;
