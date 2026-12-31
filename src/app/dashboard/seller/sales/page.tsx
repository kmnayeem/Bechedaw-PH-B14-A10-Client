"use client";

import { useEffect, useState } from "react";
import { api, type Order } from "@/lib/api";
import { ErrorBox } from "@/components/ui";
import { OrdersTable, SellerShipButton } from "@/components/OrderViews";

export default function SellerSales() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  async function load() {
    try { const r = await api.get<{ orders: Order[] }>("/api/orders/seller"); setOrders(r.orders); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load sales."); }
  }
  useEffect(() => { load(); }, [attempt]);
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">My Sales</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">Orders buyers placed on your listings. Ship confirmed, paid orders below.</p>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !orders ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : (
        <div className="space-y-4">
          <OrdersTable orders={orders} mode="seller" />
          {orders.filter((o) => o.status === "confirmed").length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
              <h2 className="font-bold">Orders ready to ship</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {orders.filter((o) => o.status === "confirmed").map((o) => (
                  <span key={o._id} className="inline-flex items-center gap-2 rounded-xl bg-stone-50 px-3 py-2 dark:bg-stone-800">
                    <span className="text-sm">{o.listing?.title || "Item"} · #{o._id.slice(0, 6)}</span>
                    <SellerShipButton order={o} onDone={load} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
