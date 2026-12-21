// src/lib/api.ts
import axios from "axios";

export const BASE_PATH = (
  process.env.NEXT_PUBLIC_BASE_PATH || "/lab-view-yth"
).replace(/\/+$/, "");

export function withBasePath(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean.startsWith(BASE_PATH) ? clean : `${BASE_PATH}${clean}`;
}

export const api = axios.create({
  baseURL: BASE_PATH,
  timeout: 30000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (typeof window !== "undefined" && err.response?.status === 401) {
      const loginPath = withBasePath("/login");
      if (!window.location.pathname.startsWith(loginPath)) {
        window.location.href = loginPath;
      }
    }
    return Promise.reject(err);
  },
);
