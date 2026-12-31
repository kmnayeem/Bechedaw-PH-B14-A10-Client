"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, formatPrice, type Order } from "@/lib/api";
import { EmptyState, StatusBadge } from "@/components/ui";

export function OrdersTable({ orders, mode }: { orders: Order[]; mode: "buyer" | "seller" | "admin" }) {
  if (!orders.length) {
    return <EmptyState title="No orders yet" text={mode === "seller" ? "Paid orders for your listings will appear here." : "When you buy an approved listing, your order will appear here."} href={mode === "buyer" ? "/listings" : undefined} cta={mode === "buyer" ? "Browse listings" : undefined} />;
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800">
          <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
              <td className="px-4 py-3 font-mono text-xs">#{o._id.slice(0, 8)}</td>
              <td className="px-4 py-3">{o.listing?.title || "Listing"}<span className="block text-xs text-stone-500">{mode === "seller" ? `Buyer: ${o.buyer?.name || ""}` : mode === "admin" ? `${o.buyer?.name || ""} → ${o.seller?.name || ""}` : `Seller: ${o.seller?.businessName || o.seller?.name || ""}`}</span></td>
              <td className="px-4 py-3 font-semibold">{formatPrice(o.amount)}</td>
              <td className="px-4 py-3"><StatusBadge value={o.paymentStatus} /></td>
              <td className="px-4 py-3"><StatusBadge value={o.status} /></td>
              <td className="px-4 py-3"><Link href={`/dashboard/user/orders/${o._id}`} className="font-semibold text-amber-700 hover:underline dark:text-amber-400">Details</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OrderActions({ order, onDone }: { order: Order; onDone?: () => void }) {
  const [busy, setBusy] = useState("");
  async function act(status: string, label: string) {
    if (!confirm(`Mark this order as ${label}?`)) return;
    setBusy(status);
    try {
      await api.patch(`/api/orders/${order._id}/status`, { status });
      toast.success(`Order marked ${label}.`);
      onDone?.();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Action failed"); }
    finally { setBusy(""); }
  }
  async function syncPayment() {
    setBusy("sync");
    try {
      const res = await api.get<{ paymentStatus: string }>(`/api/payments/status/${order._id}`);
      toast.success(res.paymentStatus === "paid" ? "Payment confirmed as paid." : `Payment status: ${res.paymentStatus}`);
      onDone?.();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not sync payment. Please retry."); }
    finally { setBusy(""); }
  }
  async function retryPayment() {
    setBusy("retry");
    try {
      const res = await api.post<{ url: string }>("/api/payments/create-checkout", { listingId: order.listingId, shippingAddress: order.shippingAddress || "Address on order" });
      window.location.href = res.url;
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not restart checkout."); setBusy(""); }
  }
  const btn = "rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold hover:border-amber-600 disabled:opacity-50 dark:border-stone-700";
  return (
    <div className="flex flex-wrap gap-2">
      {order.status === "shipped" && <button disabled={!!busy} onClick={() => act("delivered", "delivered")} className={btn}>Mark delivered</button>}
      {order.status === "pending" && order.paymentStatus === "unpaid" && <button disabled={!!busy} onClick={() => act("cancelled", "cancelled")} className={btn}>Cancel order</button>}
      {order.paymentStatus === "unpaid" && order.status === "pending" && <button disabled={!!busy} onClick={retryPayment} className="rounded-xl bg-stone-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50 dark:bg-amber-100 dark:text-stone-900">{busy === "retry" ? "Opening Stripe…" : "Retry payment"}</button>}
      {order.paymentStatus !== "paid" && <button disabled={!!busy} onClick={syncPayment} className={btn}>{busy === "sync" ? "Syncing…" : "Sync payment status"}</button>}
    </div>
  );
}

export function SellerShipButton({ order, onDone }: { order: Order; onDone?: () => void }) {
  const [busy, setBusy] = useState(false);
  if (!(order.status === "confirmed" && order.paymentStatus === "paid")) return null;
  return (
    <button disabled={busy} onClick={async () => {
      if (!confirm("Mark this order as shipped?")) return;
      setBusy(true);
      try { await api.patch(`/api/orders/${order._id}/status`, { status: "shipped" }); toast.success("Order marked shipped."); onDone?.(); }
      catch (e) { toast.error(e instanceof Error ? e.message : "Could not update order."); }
      finally { setBusy(false); }
    }} className="rounded-xl bg-stone-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50 dark:bg-amber-100 dark:text-stone-900">{busy ? "Updating…" : "Mark shipped"}</button>
  );
}
