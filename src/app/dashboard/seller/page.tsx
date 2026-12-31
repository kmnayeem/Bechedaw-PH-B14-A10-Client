"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { api, formatPrice } from "@/lib/api";
import { btnPrimary, EmptyState, ErrorBox, StatCard, StatusBadge } from "@/components/ui";
import { useMe } from "@/components/DashboardShell";
import { OrdersTable } from "@/components/OrderViews";
import type { Listing, SellerDashboardData } from "@/types/type";

export default function SellerOverview() {
  const me = useMe();
  const [data, setData] = useState<SellerDashboardData | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [d, l] = await Promise.all([
          api.get<SellerDashboardData>("/api/dashboard/seller"),
          api.get<{ items: Listing[] }>("/api/seller/listings"),
        ]);
        if (cancelled) return;
        setData(d);
        setListings(l.items || []);
        setError("");
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Could not load seller dashboard.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  async function removeListing(l: Listing) {
    if (!confirm(`Delete "${l.title}"? This cannot be undone.`)) return;
    try {
      await api.del(`/api/seller/listings/${l._id}`);
      toast.success("Listing deleted.");
      setAttempt((a) => a + 1);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  if (error) return <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />;
  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
        ))}
      </div>
    );
  }

  const max = Math.max(1, ...data.monthlySales.map((m) => m.value));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Welcome back{me?.name ? `, ${me.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Manage your listings, track sales revenue, and ship buyer orders.
          </p>
        </div>
        <Link href="/dashboard/seller/listings/create" className={btnPrimary}>
          <Plus size={17} />
          Sell an Item
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total listings" value={data.stats.totalListings} />
        <StatCard label="Active listings" value={data.stats.activeListings} />
        <StatCard label="Total orders" value={data.stats.totalOrdersReceived} />
        <StatCard label="Sales revenue" value={formatPrice(data.stats.totalSalesRevenue)} />
        <StatCard label="Sold listings" value={data.stats.soldListings} />
        <StatCard label="Pending shipments" value={data.stats.pendingShipments} />
        <StatCard label="Total views" value={data.stats.totalViews} />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-bold">My Published Products</h2>
        <Link
          href="/dashboard/seller/listings"
          className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400"
        >
          Manage all
        </Link>
      </div>

      <div className="mt-3">
        {listings.length ? (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.slice(0, 6).map((l) => (
                  <tr
                    key={l._id}
                    className="border-b border-stone-100 last:border-0 dark:border-stone-800"
                  >
                    <td className="px-4 py-3 font-medium">{l.title}</td>
                    <td className="px-4 py-3">{formatPrice(l.price)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={l.status === "approved" ? "active" : l.status} />
                    </td>
                    <td className="px-4 py-3">{l.views || 0}</td>
                    <td className="px-4 py-3">
                      <span className="flex gap-3">
                        {l.status === "approved" && (
                          <Link
                            href={`/listings/${l._id}`}
                            className="font-semibold text-amber-700 hover:underline"
                          >
                            View
                          </Link>
                        )}
                        {l.status !== "sold" && (
                          <Link
                            href={`/dashboard/seller/listings/${l._id}/edit`}
                            className="font-semibold text-amber-700 hover:underline"
                          >
                            Edit
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => removeListing(l)}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No listings yet"
            text="Publish your first pre-owned item to start selling on Bechedaw.com."
            href="/dashboard/seller/listings/create"
            cta="Sell an Item"
          />
        )}
      </div>

      <h2 className="mt-10 text-lg font-bold">Monthly sales (verified)</h2>
      <div
        className="mt-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
        aria-label="Monthly sales chart"
      >
        <div className="flex items-end gap-2" style={{ height: 140 }}>
          {data.monthlySales.map((m) => (
            <div key={m.month} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] text-stone-400">
                {m.value ? formatPrice(m.value) : ""}
              </span>
              <div
                className="w-full rounded-t-lg bg-amber-600/80"
                style={{ height: `${Math.max(3, (m.value / max) * 110)}px` }}
              />
              <span className="text-[10px] text-stone-400">{m.month.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>

      <h2 className="mt-10 text-lg font-bold">Recent buyer orders</h2>
      <div className="mt-3">
        <OrdersTable orders={data.recentOrders} mode="seller" />
      </div>
    </div>
  );
}
