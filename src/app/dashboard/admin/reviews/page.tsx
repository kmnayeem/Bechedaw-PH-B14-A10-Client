"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, type Review } from "@/lib/api";
import { EmptyState, ErrorBox, btnGhost } from "@/components/ui";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [attempt, setAttempt] = useState(0);

  async function load() {
    setLoading(true);
    try {
      const r = await api.get<{ reviews: Review[]; pagination: { totalPages: number } }>(`/api/admin/reviews?page=${page}&limit=20`);
      setReviews(r.reviews || []); setTotalPages(r.pagination?.totalPages || 1); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load reviews."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page, attempt]);

  async function remove(r: Review) {
    if (!confirm("Remove this review? Use for abusive or fraudulent reviews.")) return;
    const toastId = toast.loading("Removing review...");
    try { await api.del(`/api/admin/reviews/${r._id}`); toast.success("Review removed successfully!", { id: toastId }); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Remove failed.", { id: toastId }); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Reviews</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">Moderate abusive or fraudulent reviews. Normal reviews stay.</p>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : reviews.length ? (
        <>
          <div className="space-y-3">
            {reviews.map((r) => (
              <article key={r._id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                <div className="min-w-0">
                  <p className="text-amber-600">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} <span className="ml-2 text-xs text-stone-500">{r.reviewer?.name || "Buyer"} · order #{r.orderId.slice(0, 8)}</span></p>
                  <p className="mt-1 text-sm">{r.comment || <span className="text-stone-400">No comment</span>}</p>
                </div>
                <button onClick={() => remove(r)} className="font-semibold text-red-600 hover:underline">Remove</button>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${btnGhost} disabled:opacity-40`}>Prev</button>
              <span className="text-sm">Page {page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
            </div>
          )}
        </>
      ) : <EmptyState title="No reviews yet" text="Reviews from delivered orders will appear here." />}
    </div>
  );
}
