import axios from "axios";
import { clearAuthSession } from "../utils/auth";

const api = axios.create({
  baseURL: "http://localhost:3001",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== "/login") {
      clearAuthSession();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(err)) {
    if (err.response?.status === 429) {
      return "Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit.";
    }

    const msg = err.response?.data?.message;
    const formatted = Array.isArray(msg) ? msg.join(", ") : msg;
    if (formatted) {
      return formatted;
    }
  }
  return fallback;
}

export default api;
