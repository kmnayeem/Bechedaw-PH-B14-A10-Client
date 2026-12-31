"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, formatPrice, type Order, type Review } from "@/lib/api";
import { ErrorBox, StatCard, StatusBadge } from "@/components/ui";
import { OrdersTable } from "@/components/OrderViews";

type Dash = { stats: { totalOrders: number; totalSpent: number; wishlistCount: number; deliveredOrders: number }; recentOrders: Order[]; recentReviews: Review[] };

export default function UserOverview() {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    api.get<Dash>("/api/dashboard/user").then(setData).catch((e) => setError(e instanceof Error ? e.message : "Could not load dashboard.")).finally(() => {});
  }, [attempt]);
  if (error) return <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />;
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Buyer overview</h1>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Everything here is calculated by the backend from your orders.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orders" value={data.stats.totalOrders} />
        <StatCard label="Total spent (verified payments)" value={formatPrice(data.stats.totalSpent)} />
        <StatCard label="Wishlist items" value={data.stats.wishlistCount} />
        <StatCard label="Delivered orders" value={data.stats.deliveredOrders} />
      </div>
      <h2 className="mt-10 text-lg font-bold">Recent orders</h2>
      <div className="mt-3"><OrdersTable orders={data.recentOrders} mode="buyer" /></div>
      <h2 className="mt-10 text-lg font-bold">Recent reviews</h2>
      {data.recentReviews.length ? (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {data.recentReviews.map((r) => (
            <article key={r._id} className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
              <span className="text-amber-600">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
              <p className="mt-1 text-sm">{r.comment || <span className="text-stone-400">No comment</span>}</p>
              <p className="mt-1 text-xs text-stone-500">Order #{r.orderId.slice(0, 8)}</p>
            </article>
          ))}
        </div>
      ) : <p className="mt-3 text-sm text-stone-500">No reviews yet. After an order is delivered, you can review it from the order page.</p>}
      <p className="mt-6 text-sm"><Link href="/dashboard/user/orders" className="font-semibold text-amber-700 hover:underline">View all orders →</Link></p>
      <span className="hidden"><StatusBadge value="paid" /></span>
    </div>
  );
}
