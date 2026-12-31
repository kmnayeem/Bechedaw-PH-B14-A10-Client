"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { api, formatPrice, type Order } from "@/lib/api";
import { btnGhost, btnPrimary, ErrorBox, StatusBadge } from "@/components/ui";
import { OrderActions } from "@/components/OrderViews";

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"];

function OrderDetailsInner() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    try {
      const res = await api.get<{ order: Order }>(`/api/orders/${params.id}`);
      setOrder(res.order);
      const rev = await api.get<{ reviews: { orderId: string }[] }>("/api/reviews/mine").catch(() => ({ reviews: [] }));
      setReviewed((rev.reviews || []).some((r) => r.orderId === res.order._id));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load this order."); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [params.id, attempt]);

  async function submitReview() {
    setSubmitting(true);
    try {
      await api.post("/api/reviews", { orderId: order!._id, rating, comment: comment.trim() });
      toast.success("Review submitted. Thank you!");
      setReviewed(true);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not submit review."); }
    finally { setSubmitting(false); }
  }

  async function downloadReceipt() {
    try {
      const res = await api.get<{ receipt: Record<string, unknown> }>(`/api/orders/${order!._id}/receipt`);
      const blob = new Blob([JSON.stringify(res.receipt, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `bechedaw-receipt-${order!._id.slice(0, 8)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Receipt unavailable."); }
  }

  if (error) return <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />;
  if (!order) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  const stage = TIMELINE.indexOf(order.status);

  return (
    <div>
      <Link href="/dashboard/user/orders" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">← My orders</Link>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Order #{order._id.slice(0, 8)}</h1>

      <ol className="mt-6 flex flex-wrap items-center gap-2" aria-label="Order timeline">
        {TIMELINE.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${stage >= i && order.status !== "cancelled" ? "bg-amber-700 text-white" : "bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-300"}`}>{s}</span>
            {i < TIMELINE.length - 1 && <span aria-hidden className="text-stone-300">→</span>}
          </li>
        ))}
        {(order.status === "cancelled" || order.status === "refunded") && <StatusBadge value={order.status} />}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          {order.listing?.images?.[0] ? <span className="relative block aspect-[16/8]"><Image src={order.listing.images[0]} alt={order.listing.title || ""} fill sizes="600px" className="object-cover" /></span> : null}
          <div className="space-y-2 p-5 text-sm">
            <p className="text-lg font-bold">{order.listing?.title || "Listing"}</p>
            <p className="flex justify-between"><span className="text-stone-500">Amount</span><strong>{formatPrice(order.amount)}</strong></p>
            <p className="flex justify-between"><span className="text-stone-500">Payment status</span><StatusBadge value={order.paymentStatus} /></p>
            <p className="flex justify-between"><span className="text-stone-500">Order status</span><StatusBadge value={order.status} /></p>
            <p className="flex justify-between"><span className="text-stone-500">Seller</span><span>{order.seller?.businessName || order.seller?.name || "—"}</span></p>
            {order.shippingAddress && <p><span className="text-stone-500">Shipping address:</span><br />{order.shippingAddress}</p>}
            {order.listing && <Link href={`/listings/${order.listing._id}`} className="inline-block font-semibold text-amber-700 hover:underline">View listing</Link>}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="font-bold">Actions</h2>
            <div className="mt-3"><OrderActions order={order} onDone={load} /></div>
            {order.paymentStatus === "paid" && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={downloadReceipt} className={btnPrimary}>Download receipt (JSON)</button>
                <button onClick={() => window.print()} className={btnGhost}>Print receipt</button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="font-bold">Review this purchase</h2>
            {order.status !== "delivered" ? (
              <p className="mt-2 text-sm text-stone-500">Reviews unlock after the order is delivered (seller ships → you mark delivered).</p>
            ) : reviewed ? (
              <p className="mt-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">You already reviewed this order. Thank you!</p>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} aria-checked={rating === n} role="radio" className={`text-2xl ${n <= rating ? "text-amber-500" : "text-stone-300 dark:text-stone-600"}`}>★</button>
                  ))}
                </div>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={1000} placeholder="How was the item and seller?" className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600 dark:border-stone-700 dark:bg-stone-900" />
                <button disabled={submitting} onClick={submitReview} className={btnPrimary}>{submitting ? "Submitting…" : "Submit review"}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetails() { return <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}><OrderDetailsInner /></Suspense>; }
