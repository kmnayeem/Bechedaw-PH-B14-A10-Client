"use client";

import { useEffect, useState } from "react";
import { api, type Order } from "@/lib/api";
import { ErrorBox } from "@/components/ui";
import { OrdersTable } from "@/components/OrderViews";

export default function BuyerOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    api.get<{ orders: Order[] }>("/api/orders/buyer").then((r) => setOrders(r.orders)).catch((e) => setError(e instanceof Error ? e.message : "Could not load orders."));
  }, [attempt]);
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">My Orders</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">Track payment and delivery status. Payment is confirmed only after server-side Stripe verification.</p>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !orders ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : <OrdersTable orders={orders} mode="buyer" />}
    </div>
  );
}
