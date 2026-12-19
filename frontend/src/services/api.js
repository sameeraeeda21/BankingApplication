import axios from "axios";
import { getToken } from "../utils/auth";
import { clearAuth } from "../store/slices/authSlice";

// Injected at startup (index.js) to avoid circular import:
// api.js → store.js → authSlice.js → api.js
let _store = null;
export function injectStore(store) {
  _store = store;
}

const api = axios.create({
  baseURL: "http://localhost:8080" || "",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT to every outgoing request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global 401 / 403 handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      if (_store) {
        _store.dispatch(clearAuth());
      }
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
