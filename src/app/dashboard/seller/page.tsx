"use client";

import { useEffect, useState } from "react";
import { api, formatPrice, type Order } from "@/lib/api";
import { ErrorBox, StatCard } from "@/components/ui";
import { OrdersTable } from "@/components/OrderViews";

type Dash = {
  stats: { totalListings: number; activeListings: number; pendingListings: number; soldListings: number; totalOrdersReceived: number; totalSalesRevenue: number; pendingShipments: number; totalViews: number };
  monthlySales: { month: string; value: number }[];
  recentOrders: Order[];
};

export default function SellerOverview() {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    api.get<Dash>("/api/dashboard/seller").then(setData).catch((e) => setError(e instanceof Error ? e.message : "Could not load seller dashboard."));
  }, [attempt]);
  if (error) return <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />;
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;
  const max = Math.max(1, ...data.monthlySales.map((m) => m.value));
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Seller overview</h1>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Revenue counts verified paid orders only.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total listings" value={data.stats.totalListings} />
        <StatCard label="Active listings" value={data.stats.activeListings} />
        <StatCard label="Pending approval" value={data.stats.pendingListings} />
        <StatCard label="Sold listings" value={data.stats.soldListings} />
        <StatCard label="Orders received" value={data.stats.totalOrdersReceived} />
        <StatCard label="Sales revenue" value={formatPrice(data.stats.totalSalesRevenue)} />
        <StatCard label="Pending shipments" value={data.stats.pendingShipments} />
        <StatCard label="Total views" value={data.stats.totalViews} />
      </div>
      <h2 className="mt-10 text-lg font-bold">Monthly sales (verified)</h2>
      <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900" aria-label="Monthly sales chart">
        <div className="flex items-end gap-2" style={{ height: 140 }}>
          {data.monthlySales.map((m) => (
            <div key={m.month} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] text-stone-400">{m.value ? formatPrice(m.value) : ""}</span>
              <div className="w-full rounded-t-lg bg-amber-600/80" style={{ height: `${Math.max(3, (m.value / max) * 110)}px` }} />
              <span className="text-[10px] text-stone-400">{m.month.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>
      <h2 className="mt-10 text-lg font-bold">Recent orders</h2>
      <div className="mt-3"><OrdersTable orders={data.recentOrders} mode="seller" /></div>
    </div>
  );
}
