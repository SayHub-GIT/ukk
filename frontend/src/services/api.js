import axios from "axios";

const TOKEN_KEY = "aurevia_token";
let onAuthFailure = null;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const hasToken = Boolean(localStorage.getItem(TOKEN_KEY));

    if (hasToken && [401, 403].includes(status)) {
      onAuthFailure?.();
    }

    return Promise.reject(error);
  },
);

export const setAuthFailureHandler = (handler) => {
  onAuthFailure = handler;
};

export default api;
