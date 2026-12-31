import { authClient } from "@/lib/auth-client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export type AppUser = {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  role: "admin" | "user" | "seller";
  sellerStatus?: "pending" | "approved" | "rejected" | null;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
};

export type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  listingCount?: number;
};

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images?: string[];
  price: number;
  categoryId: string;
  category?: { _id: string; name: string; image?: string } | null;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  sellerId: string;
  seller?: { _id: string; name: string; businessName?: string; profileImage?: string } | null;
  status: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
};

export type Order = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress?: string;
  listing?: { _id: string; title: string; price: number; images?: string[]; condition?: string; location?: string } | null;
  buyer?: { _id: string; name: string; email: string } | null;
  seller?: { _id: string; name: string; email: string; businessName?: string } | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Review = {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  reviewer?: { _id: string; name: string; profileImage?: string } | null;
  createdAt?: string;
};

export type NotificationItem = {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
};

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
  if (user.role === "seller") return user.sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/seller/status";
  return "/dashboard/user";
}
