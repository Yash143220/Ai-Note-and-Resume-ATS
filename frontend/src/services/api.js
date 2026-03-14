import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

const defaultBaseUrl = api.defaults.baseURL;

const shouldTryLocalFallback = (error) => {
  if (!defaultBaseUrl || import.meta.env.VITE_API_URL) return false;
  if (error.response) return false;
  return defaultBaseUrl.includes("localhost:5000");
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sf_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (!originalRequest || originalRequest.__localFallbackTried) {
      return Promise.reject(error);
    }

    if (shouldTryLocalFallback(error)) {
      originalRequest.__localFallbackTried = true;
      originalRequest.baseURL = "http://localhost:5001/api";
      return api.request(originalRequest);
    }

    return Promise.reject(error);
  }
);

export default api;
