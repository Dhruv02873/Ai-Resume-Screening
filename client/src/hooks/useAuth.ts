import { create } from "zustand";
import axios from "axios";

// Configure axios defaults - use relative /api prefix so Vite proxy works in dev
// and same-origin works in production
axios.defaults.baseURL = "/api";
axios.defaults.withCredentials = true;
axios.defaults.headers.common["Content-Type"] = "application/json";

const useAuth = create((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post("/auth/login", {
        email,
        password,
      });
      const { token, user } = response.data;
      localStorage.setItem("token", token);
      set({ user, token, isLoading: false });
      return user;
    } catch (error) {
      set({
        error: error.response?.data?.message || "An error occurred",
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post("/auth/register", userData);
      const { token, user } = response.data;
      localStorage.setItem("token", token);
      set({ user, token, isLoading: false });
      return user;
    } catch (error) {
      set({
        error: error.response?.data?.message || "An error occurred",
        isLoading: false,
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      set({ user: null, isLoading: false });
      return;
    }

    try {
      const response = await axios.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 5000,
      });
      set({ user: response.data, isLoading: false });
    } catch (error) {
      localStorage.removeItem("token");
      set({ user: null, token: null, isLoading: false });
    }
  },
}));

// Initialize auth state
useAuth.getState().checkAuth();

// Axios interceptor for adding token to requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Axios interceptor for handling token expiration
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuth.getState().logout();
    }
    return Promise.reject(error);
  }
);

export { useAuth };
