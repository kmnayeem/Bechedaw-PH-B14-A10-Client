import { authClient } from "@/lib/auth-client";
import type {
  AppUser,
  Category,
  Listing,
  NotificationItem,
  Order,
  Review,
} from "@/types/type";

export type { AppUser, Category, Listing, NotificationItem, Order, Review };

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

// Central API client. It NEVER clears the auth session on ordinary API
// failures (500s, timeouts, payment issues). Only a genuine 401 from a
// protected call is surfaced as an auth error to the caller.
export async function apiFetch<T = Record<string, unknown>>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (auth) {
    try {
      const { data } = await authClient.token();
      if (data?.token) headers.set("Authorization", `Bearer ${data.token}`);
    } catch {
      // No token available; protected APIs will return 401.
    }
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, { ...init, headers });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((body as { message?: string }).message || `Request failed (${res.status})`) as Error & { status?: number; body?: unknown };
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body as T;
}

export const api = {
  get: <T = Record<string, unknown>>(path: string, auth = true) => apiFetch<T>(path, { method: "GET" }, auth),
  post: <T = Record<string, unknown>>(path: string, data?: unknown, auth = true) =>
    apiFetch<T>(path, { method: "POST", body: data !== undefined ? JSON.stringify(data) : undefined }, auth),
  patch: <T = Record<string, unknown>>(path: string, data?: unknown) =>
    apiFetch<T>(path, { method: "PATCH", body: data !== undefined ? JSON.stringify(data) : undefined }),
  del: <T = Record<string, unknown>>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};

export async function getMe(): Promise<{ user: AppUser; sellerApplication: unknown }> {
  return api.get("/api/users/me");
}

export function formatPrice(n?: number) {
  if (n === undefined || n === null) return "—";
  return `৳${Number(n).toLocaleString("en-IN")}`;
}

export function dashboardHref(user?: AppUser | null) {
  if (!user) return "/signin";
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}
