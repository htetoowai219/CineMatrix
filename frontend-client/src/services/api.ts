import axios from "axios";
import { useUserStore } from "../stores/user.store";

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url ?? "");
    const isAuthAttempt =
      url.includes("/user/login") || url.includes("/user/register");

    if (status === 401 && !isAuthAttempt) {
      const store = useUserStore.getState();
      if (store.isAuthenticated || store.accessToken) {
        store.logout();
      }
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
