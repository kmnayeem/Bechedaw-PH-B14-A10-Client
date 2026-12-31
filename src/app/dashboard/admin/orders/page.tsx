"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { api, formatPrice, type Order } from "@/lib/api";
import { EmptyState, ErrorBox, StatusBadge, btnGhost, inputCls } from "@/components/ui";

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [attempt, setAttempt] = useState(0);

  async function load() {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) sp.set("status", status);
      if (paymentStatus) sp.set("paymentStatus", paymentStatus);
      if (search) sp.set("search", search);
      const r = await api.get<{ orders: Order[]; pagination: { totalPages: number } }>(`/api/admin/orders?${sp}`);
      setOrders(r.orders || []); setTotalPages(r.pagination?.totalPages || 1); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load orders."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status, paymentStatus, page, attempt]);

  async function refund(o: Order) {
    if (!confirm(`Refund order #${o._id.slice(0, 8)} via Stripe? This only completes after Stripe confirms.`)) return;
    const toastId = toast.loading("Processing Stripe refund...");
    try { await api.post(`/api/admin/payments/${o._id}/refund`, {}); toast.success("Refund confirmed by Stripe!", { id: toastId }); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Refund failed.", { id: toastId }); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Orders</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Search and filter all orders. Refunds are recorded only after Stripe confirms them.</p>
      <form className="mb-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search buyer/seller name or email…" aria-label="Search orders" className={`${inputCls} max-w-xs`} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Order status" className={`${inputCls} max-w-[170px]`}>
          <option value="">Any order status</option>{["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }} aria-label="Payment status" className={`${inputCls} max-w-[170px]`}>
          <option value="">Any payment status</option>{["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className={btnGhost}>Search</button>
      </form>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : orders.length ? (
        <>
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer → Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
              <tbody>{orders.map((o) => (
                <tr key={o._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3 font-mono text-xs">#{o._id.slice(0, 8)}</td>
                  <td className="px-4 py-3">{o.buyer?.name || "—"} → {o.seller?.name || "—"}<span className="block text-xs text-stone-500">{o.listing?.title || ""}</span></td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(o.amount)}</td>
                  <td className="px-4 py-3"><StatusBadge value={o.paymentStatus} /></td>
                  <td className="px-4 py-3"><StatusBadge value={o.status} /></td>
                  <td className="px-4 py-3"><span className="flex gap-3">
                    <Link href={`/dashboard/user/orders/${o._id}`} className="font-semibold text-amber-700 hover:underline">Details</Link>
                    {o.paymentStatus === "paid" && <button onClick={() => refund(o)} className="font-semibold text-violet-700 hover:underline">Refund</button>}
                  </span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${btnGhost} disabled:opacity-40`}>Prev</button>
              <span className="text-sm">Page {page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
            </div>
          )}
        </>
      ) : <EmptyState title="No orders found" text="Try different filters." />}
    </div>
  );
}
