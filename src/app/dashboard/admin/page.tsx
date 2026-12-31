"use client";

import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import { ErrorBox, StatCard } from "@/components/ui";

type Dash = {
  stats: { totalUsers: number; totalSellers: number; pendingSellers: number; approvedSellers: number; totalListings: number; totalOrders: number; totalRevenue: number };
  listingStatusDistribution: Record<string, number>;
  monthlyRevenue: { month: string; value: number }[];
  monthlyOrders: { month: string; value: number }[];
  monthlyListings: { month: string; value: number }[];
  popularCategories: { categoryId: string; listingCount: number }[];
  sellerApprovalTrends: { month: string; value: number }[];
};

function Trend({ title, rows, money }: { title: string; rows: { month: string; value: number }[]; money?: boolean }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <h3 className="font-bold">{title}</h3>
      <div className="mt-4 flex h-28 items-end gap-2">
        {rows.map((r) => (
          <div key={r.month} className="flex flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[10px] text-stone-400">{r.value ? (money ? formatPrice(r.value) : r.value) : ""}</span>
            <div className="w-full rounded-t-lg bg-amber-600/80" style={{ height: `${Math.max(3, (r.value / max) * 84)}px` }} />
            <span className="text-[10px] text-stone-400">{r.month.slice(5)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    api.get<Dash>("/api/dashboard/admin").then(setData).catch((e) => setError(e instanceof Error ? e.message : "Could not load admin analytics."));
  }, [attempt]);
  if (error) return <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />;
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;
  const s = data.stats;
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Admin overview</h1>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Aggregation-based analytics. Revenue counts only server-verified paid orders.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={s.totalUsers} />
        <StatCard label="Total sellers" value={s.totalSellers} />
        <StatCard label="Pending seller applications" value={s.pendingSellers} hint="Needs review in Sellers" />
        <StatCard label="Approved sellers" value={s.approvedSellers} />
        <StatCard label="Total listings" value={s.totalListings} />
        <StatCard label="Total orders" value={s.totalOrders} />
        <StatCard label="Verified revenue" value={formatPrice(s.totalRevenue)} />
        <StatCard label="Listing statuses" value={Object.entries(data.listingStatusDistribution).map(([k, v]) => `${k}: ${v}`).join(" · ") || "—"} />
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Trend title="Monthly revenue" rows={data.monthlyRevenue} money />
        <Trend title="Monthly orders" rows={data.monthlyOrders} />
        <Trend title="Monthly listings" rows={data.monthlyListings} />
        <Trend title="Seller approvals" rows={data.sellerApprovalTrends} />
      </div>
      <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h3 className="font-bold">Popular categories (by listings)</h3>
        {data.popularCategories.length ? (
          <ul className="mt-3 space-y-1 text-sm">
            {data.popularCategories.map((c) => <li key={c.categoryId} className="flex justify-between border-b border-stone-100 py-1.5 last:border-0 dark:border-stone-800"><span className="font-mono text-xs">{c.categoryId.slice(0, 12)}…</span><strong>{c.listingCount}</strong></li>)}
          </ul>
        ) : <p className="mt-2 text-sm text-stone-500">No listings yet.</p>}
      </div>
    </div>
  );
}
