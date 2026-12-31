"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type Review } from "@/lib/api";
import { EmptyState, ErrorBox } from "@/components/ui";

export default function MyReviews() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    api.get<{ reviews: Review[] }>("/api/reviews/mine").then((r) => setReviews(r.reviews)).catch((e) => setError(e instanceof Error ? e.message : "Could not load reviews."));
  }, [attempt]);
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">My Reviews</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">One review per delivered order.</p>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !reviews ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : reviews.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <article key={r._id} className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
              <p className="text-amber-600">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
              <p className="mt-2 text-sm leading-6">{r.comment || "No comment"}</p>
              <p className="mt-2 text-xs text-stone-500">Order <Link className="font-semibold text-amber-700 hover:underline" href={`/dashboard/user/orders/${r.orderId}`}>#{r.orderId.slice(0, 8)}</Link> · {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}</p>
            </article>
          ))}
        </div>
      ) : <EmptyState title="No reviews yet" text="After an order is delivered, open it from My Orders to leave a rating." href="/dashboard/user/orders" cta="View my orders" />}
    </div>
  );
}
