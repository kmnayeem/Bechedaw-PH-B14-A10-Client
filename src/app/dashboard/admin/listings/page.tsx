"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, formatPrice, type Listing } from "@/lib/api";
import { EmptyState, ErrorBox, StatusBadge, btnGhost, inputCls } from "@/components/ui";

export default function AdminListings() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [attempt, setAttempt] = useState(0);

  async function load() {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) sp.set("status", status);
      if (search) sp.set("search", search);
      const r = await api.get<{ items: Listing[]; pagination: { totalPages: number } }>(`/api/admin/listings?${sp}`);
      setItems(r.items || []); setTotalPages(r.pagination?.totalPages || 1); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load listings."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status, page, attempt]);

  async function act(id: string, kind: "status" | "feature" | "delete", payload?: Record<string, unknown>) {
    try {
      if (kind === "status") await api.patch(`/api/admin/listings/${id}/status`, payload);
      else if (kind === "feature") await api.patch(`/api/admin/listings/${id}/feature`, payload);
      else { if (!confirm("Remove this listing permanently?")) return; await api.del(`/api/admin/listings/${id}`); }
      toast.success("Done."); load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Action failed."); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Listings Moderation</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Approve or reject pending listings, feature favorites, and remove inappropriate items.</p>
      <form className="mb-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search listings…" aria-label="Search listings" className={`${inputCls} max-w-xs`} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status" className={`${inputCls} max-w-[180px]`}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="sold">Sold</option>
        </select>
        <button className={btnGhost}>Search</button>
      </form>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : items.length ? (
        <>
          <div className="space-y-3">
            {items.map((l) => (
              <article key={l._id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{l.title}</p>
                    <p className="text-xs text-stone-500">{formatPrice(l.price)} · {l.location} · {l.category?.name || "—"} · {l.views || 0} views · seller {l.seller?.name || l.sellerId.slice(0, 8)}</p>
                    <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-stone-500">{l.description}</p>
                  </div>
                  <span className="flex items-center gap-2"><StatusBadge value={l.status} />{l.isFeatured && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">Featured</span>}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {l.status === "pending" && <button onClick={() => act(l._id, "status", { status: "approved" })} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Approve</button>}
                  {(l.status === "pending" || l.status === "approved") && <button onClick={() => act(l._id, "status", { status: "rejected" })} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">Reject</button>}
                  {l.status === "approved" && <button onClick={() => act(l._id, "feature", { isFeatured: !l.isFeatured })} className="rounded-lg border border-amber-500 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50">{l.isFeatured ? "Unfeature" : "Feature"}</button>}
                  <button onClick={() => act(l._id, "delete")} className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-stone-100 dark:border-stone-700">Remove</button>
                </div>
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
      ) : <EmptyState title="No listings found" text="Try another status filter or search term." />}
    </div>
  );
}
