import { clearSession } from './session';
import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";
export const BACKEND_ROOT_URL = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000, // 15 second timeout — fails fast instead of hanging indefinitely
});

// Request Interceptor: Automatically attach JWT token to every API request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token && !config.url?.startsWith("/auth/")) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Handle token expiration or unauthorized access
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            if (!error.config?.url?.startsWith("/auth/")) {
                clearSession();
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;